import test from "node:test";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
test("fresh database, RLS, assignment history and locked closure", async (t) => {
  const db = new PGlite();
  t.after(() => db.close());
  const run = (sql) => db.exec(sql);
  const count = async (table) =>
    (await db.query("select count(*)::int as n from " + table)).rows[0].n;
  await run(`create role anon;create role authenticated;create schema auth;create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('app.staff_id',true),'')::uuid$$;
grant usage on schema auth to authenticated;
insert into auth.users values ('10000000-0000-4000-8000-000000000001');`);
  for (const f of readdirSync("supabase/migrations").sort())
    await run(readFileSync("supabase/migrations/" + f, "utf8"));
  const seed = readFileSync("supabase/seed.sql", "utf8");
  await run(seed);
  await run(seed);
  assert.equal(await count("status_events"), 5);
  await run(
    "insert into staff(id,name) select id,'Demo' from auth.users; set role anon",
  );
  await assert.rejects(count("requests"), /permission denied/);
  await run(
    "insert into requests(name,phone,service_type,city_area,preferred_date,language) values('Example','9000000000','Cleaning','Delhi',current_date+2,'Hindi')",
  );
  await run("reset role;set role authenticated");
  assert.equal(await count("requests"), 0);
  await run("set app.staff_id='10000000-0000-4000-8000-000000000001'");
  assert.equal(await count("requests"), 6);
  // Select by service, not by an assumed seed ID or phone number.
  const rows = async (sql, args = []) => (await db.query(sql, args)).rows;
  const [ticket] = await rows(
    "select id from requests where service_type='Plumbing' and status='new' order by id limit 1",
  );
  assert.ok(ticket, "Seed must include a new plumbing request");
  const [first, second] = await rows(
    "select id from providers where service_type='Plumbing' and is_active order by id limit 2",
  );
  assert.ok(first && second, "Need two active plumbers to test reassignment");
  const [other] = await rows(
    "select id from providers where service_type='Cleaning' and is_active limit 1",
  );
  assert.ok(other, "Need an active cleaning provider for the mismatch test");
  const assign = (provider) =>
    rows("select public.assign_provider($1::uuid,$2::uuid)", [
      ticket.id,
      provider.id,
    ]);
  const change = (status) =>
    rows("update public.requests set status=$1 where id=$2 returning status", [
      status,
      ticket.id,
    ]);

  await assert.rejects(change("matched"), /Invalid status transition/i);
  await assert.rejects(assign(other), /Service type mismatch/i);
  await assign(first);
  await assert.rejects(assign(first), /Provider already assigned/i);
  await assign(second);

  const history = () =>
    rows(
      "select provider_id, unassigned_at is null as active from assignments where request_id=$1 order by active",
      [ticket.id],
    );
  assert.deepEqual(await history(), [
    { provider_id: first.id, active: false },
    { provider_id: second.id, active: true },
  ]);
  for (const status of ["contacted", "matched", "closed"]) {
    assert.deepEqual(await change(status), [{ status }]);
  }
  await assert.rejects(
    change("new"),
    /Invalid status transition|closed request|request is closed|cannot reopen/i,
  );
  await assert.rejects(assign(first), /Cannot assign a closed request/i);
  assert.deepEqual(
    await rows("select status from requests where id=$1", [ticket.id]),
    [{ status: "closed" }],
  );
  assert.equal((await history()).length, 2);
  const events = await rows(
    "select old_status,new_status,changed_by from status_events where request_id=$1 order by new_status::text",
    [ticket.id],
  );
  const staff = "10000000-0000-4000-8000-000000000001";
  assert.deepEqual(events, [
    { old_status: "matched", new_status: "closed", changed_by: staff },
    { old_status: "new", new_status: "contacted", changed_by: staff },
    { old_status: "contacted", new_status: "matched", changed_by: staff },
    { old_status: null, new_status: "new", changed_by: null },
  ]);
});

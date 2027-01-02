import test from "node:test";
import assert from "node:assert/strict";
import { canAdvance, canAssign, stages } from "../lib/workflow.ts";
import { requestSchema, todayInIndia } from "../lib/request.ts";
test("only three forward transitions", () => {
  for (const a of stages)
    for (const b of stages)
      assert.equal(
        canAdvance(a, b),
        ["new-contacted", "contacted-matched", "matched-closed"].includes(
          a + "-" + b,
        ),
      );
});
test("assignment eligibility", () => {
  const ticket = { status: "new", service_type: "Cleaning" },
    p = { id: "1", service_type: "Cleaning", is_active: true };
  assert.ok(canAssign(ticket, p));
  assert.ok(!canAssign(ticket, p, "1"));
  assert.ok(!canAssign({ ...ticket, status: "closed" }, p));
  assert.ok(!canAssign(ticket, { ...p, is_active: false }));
  assert.ok(!canAssign(ticket, { ...p, service_type: "Painting" }));
});
test("request validation rejects injected fields, bad dates and phone numbers", () => {
  const input = {
    name: "Demo",
    phone: "9000000000",
    area: "Delhi",
    date: todayInIndia(),
    language: "English",
    service: "Cleaning",
  };
  assert.ok(requestSchema().safeParse(input).success);
  for (const extra of [
    { status: "closed" },
    { role: "staff" },
    { date: "2001-01-01" },
    { phone: "1234" },
  ])
    assert.ok(!requestSchema().safeParse({ ...input, ...extra }).success);
});

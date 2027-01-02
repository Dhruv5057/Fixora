"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { services } from "@/lib/request";
import {
  stages,
  nextStage,
  canAssign,
  type Ticket,
  type Detail,
  type Stage,
} from "@/lib/workflow";
import { House, ArrowLeft, ChevronRight } from "lucide-react";
const colors = {
  new: "bg-blue-50 text-blue-800",
  contacted: "bg-amber-50 text-amber-900",
  matched: "bg-violet-100 text-violet-800",
  closed: "bg-green-50 text-green-800",
};
function Badge({ status }: { status: Stage }) {
  return (
    <span
      className={"rounded-full px-3 py-1 text-sm capitalize " + colors[status]}
    >
      {status}
    </span>
  );
}
function time(value: string) {
  return new Date(value).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  });
}
async function call(url: string, change?: object, signal?: AbortSignal) {
  const res = await fetch("/api/staff?" + url, {
    signal,
    cache: "no-store",
    ...(change
      ? {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(change),
        }
      : {}),
  });
  if ([401, 403].includes(res.status)) {
    location.replace("/login");
    throw Error("Sign in again.");
  }
  const data = await res.json();
  if (!res.ok) throw Error(data.message);
  return data;
}
type List = { rows: Ticket[]; total: number };
export default function Console({ name }: { name: string }) {
  const [id, open] = useState(""),
    [filters, filter] = useState(""),
    [page, go] = useState(1),
    [version, refresh] = useState(0);
  const [result, set] = useState<{
    key: string;
    data?: List | Detail;
    error?: string;
  }>();
  const url = id ? "id=" + id : "page=" + page + "&" + filters;
  const key = url + "#" + version;
  useEffect(() => {
    const controller = new AbortController();
    call(url, undefined, controller.signal)
      .then((data) => set({ key, data }))
      .catch((e) => {
        if (!controller.signal.aborted) set({ key, error: e.message });
      });
    return () => controller.abort();
  }, [url, key]);
  const data = result?.key === key ? result.data : undefined;
  return (
    <div className="ops">
      <header className="bg-white border-b border-gray-200">
        <div className="mx-auto max-w-6xl flex items-center gap-4 p-5">
          <Link
            href="/"
            className="mr-auto flex items-center gap-2 font-bold text-2xl"
          >
            <House
              className="bg-violet-700 rounded-lg p-1.5 text-white"
              size={36}
            />
            Fixora
          </Link>
          <span className="muted hidden sm:block">{name}</span>
          <button
            className="text-violet-800"
            onClick={async () => {
              try {
                const r = await fetch("/api/logout", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: "{}",
                });
                if (!r.ok) throw Error();
                location.replace("/login");
              } catch {
                alert("Could not sign out. Try again.");
              }
            }}
          >
            Sign out
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-9">
        {id ? (
          <button
            className="mb-6 flex gap-2 text-violet-700"
            onClick={() => open("")}
          >
            <ArrowLeft /> All requests
          </button>
        ) : (
          <>
            <div className="flex items-center justify-between mb-6">
              <h1 className="font-bold text-3xl tracking-tight">
                Service requests
              </h1>
              <button
                className="text-violet-700"
                onClick={() => refresh(version + 1)}
              >
                Refresh
              </button>
            </div>
            <form
              hidden={!!id}
              className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1.2fr_1.2fr_auto_auto]"
              onSubmit={(e) => {
                e.preventDefault();
                const params = new URLSearchParams();
                new FormData(e.currentTarget).forEach((v, k) => {
                  if (v) params.set(k, String(v));
                });
                filter(params.toString());
                go(1);
                refresh(version + 1);
              }}
              onReset={() => {
                filter("");
                go(1);
              }}
            >
              <input
                name="q"
                aria-label="Search requests"
                placeholder="Name, phone or full ID"
                defaultValue={new URLSearchParams(filters).get("q") || ""}
              />
              <select
                name="status"
                aria-label="Status"
                defaultValue={new URLSearchParams(filters).get("status") || ""}
              >
                <option value="">All statuses</option>
                {stages.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
              <select
                name="service"
                aria-label="Service"
                defaultValue={new URLSearchParams(filters).get("service") || ""}
              >
                <option value="">All services</option>
                {services.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
              <input
                name="area"
                aria-label="Area"
                placeholder="City or area"
                defaultValue={new URLSearchParams(filters).get("area") || ""}
              />
              <button className="action">Apply</button>
              <button type="reset">Clear</button>
            </form>
          </>
        )}
        {result?.key !== key ? (
          <p role="status">Loading…</p>
        ) : result.error ? (
          <div className="panel" role="alert">
            {result.error}{" "}
            <button className="underline" onClick={() => refresh(version + 1)}>
              Retry
            </button>
          </div>
        ) : (
          data &&
          ("ticket" in data ? (
            <RequestDetail data={data} reload={() => refresh(version + 1)} />
          ) : (
            <>
              <div className="panel divide-y divide-gray-100">
                {!data.rows.length && <p>No requests found.</p>}
                {data.rows.map((t) => (
                  <button
                    className="grid w-full text-left gap-3 py-5 items-center sm:grid-cols-[1.1fr_1fr_1fr_auto_auto] hover:bg-violet-50 rounded-lg px-2"
                    key={t.id}
                    onClick={() => open(t.id)}
                  >
                    <span className="wrap-break-words">
                      <b>{t.name}</b>
                      <br />
                      <span className="muted">{t.phone}</span>
                    </span>
                    <span>
                      {t.service_type}
                      <br />
                      <span className="muted wrap-break-words">{t.city_area}</span>
                    </span>
                    <span className="muted">{time(t.created_at)}</span>
                    <span>
                      <Badge status={t.status} />
                    </span>
                    <ChevronRight className="hidden sm:block text-violet-600" />
                  </button>
                ))}
              </div>
              <div className="flex justify-between py-5 text-sm">
                <button disabled={page <= 1} onClick={() => go(page - 1)}>
                  ← Previous
                </button>
                <span>
                  {data.total} results · Page {page}
                </span>
                <button
                  disabled={page * 10 >= data.total}
                  onClick={() => go(page + 1)}
                >
                  Next →
                </button>
              </div>
            </>
          ))
        )}
      </main>
    </div>
  );
}
function RequestDetail({ data, reload }: { data: Detail; reload: () => void }) {
  const { ticket: t, assignments, events, providers } = data;
  const [busy, setBusy] = useState(false),
    [error, fail] = useState("");
  const active = assignments.find((a) => !a.unassigned_at)?.provider_id;
  const provider = providers.find((p) => p.id === active);
  const eligible = providers.filter((p) => canAssign(t, p, active));
  const next = nextStage(t.status);
  async function save(values: object) {
    setBusy(true);
    fail("");
    try {
      await call("", { id: t.id, ...values });
      reload();
    } catch (e) {
      fail(e instanceof Error ? e.message : "Could not save");
      setBusy(false);
    }
  }
  const history = [
    ...events.map((e) => ({
      date: e.changed_at,
      text: e.old_status
        ? e.old_status + " → " + e.new_status
        : "Request received · new",
      actor: e.changed_by,
    })),
    ...assignments.map((a) => ({
      date: a.assigned_at,
      text:
        "Assigned to " +
        (providers.find((p) => p.id === a.provider_id)?.name || a.provider_id),
      actor: a.assigned_by,
    })),
  ].sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
  return (
    <div className="grid gap-5 md:grid-cols-2 items-start">
      <section className="panel">
        <div className="flex items-center justify-between mb-5">
          <h1 className="text-2xl font-bold">{t.service_type}</h1>
          <Badge status={t.status} />
        </div>
        <dl className="grid gap-4 sm:grid-cols-2">
          {[
            ["Customer", t.name],
            ["Phone", t.phone],
            ["Area", t.city_area],
            ["Preferred date", t.preferred_date],
            ["Language", t.language],
            ["Received (IST)", time(t.created_at)],
            ["Request ID", t.id],
            ["Notes", t.notes || "—"],
          ].map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <hr className="my-6 border-gray-200" />
        <h2>Provider</h2>
        <p>
          {provider ? provider.name + " · " + provider.phone : "Unassigned"}
        </p>
        {next ? (
          <>
            <form
              className="grid gap-3 mt-4"
              onSubmit={(e) => {
                e.preventDefault();
                save({
                  provider: new FormData(e.currentTarget).get("provider"),
                });
              }}
            >
              <select
                required
                name="provider"
                aria-label="Choose provider"
                defaultValue=""
              >
                <option value="" disabled>
                  {eligible.length
                    ? "Choose a provider"
                    : "No other matching providers"}
                </option>
                {eligible.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} · {p.city_area} · {p.language}
                  </option>
                ))}
              </select>
              <button
                disabled={busy || !eligible.length}
                className="rounded-xl border border-violet-300 text-violet-700 p-3"
              >
                {active ? "Reassign" : "Assign provider"}
              </button>
            </form>
            <button
              disabled={busy}
              className="action mt-3 w-full"
              onClick={() => {
                if (next !== "closed" || confirm("Close permanently?"))
                  save({ status: next });
              }}
            >
              {busy ? "Saving…" : "Mark as " + next}
            </button>
          </>
        ) : (
          <p className="muted mt-4">Closed requests are locked.</p>
        )}
        {error && (
          <p role="alert" className="mt-3 text-red-700">
            {error}{" "}
            <button className="underline" onClick={reload}>
              Refresh
            </button>
          </p>
        )}
      </section>
      <section className="panel">
        <h2>Activity · IST</h2>
        <ol className="ml-2 border-l border-violet-200">
          {history.map((h, i) => (
            <li className="pl-5 pb-6 relative" key={i}>
              <span className="absolute top-1.5 -left-1.5 bg-violet-500 rounded-full size-3" />
              <b>{h.text}</b>
              <p className="muted">{time(h.date)}</p>
              {h.actor && <p className="muted break-all">Staff · {h.actor}</p>}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

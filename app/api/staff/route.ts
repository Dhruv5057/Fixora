import { z } from "zod";
import { api, body, Failure, handle, reply, staff } from "@/lib/staff-api";
import { services } from "@/lib/request";
import {
  stages,
  canAdvance,
  canAssign,
  type Ticket,
  type Detail,
  type Provider,
} from "@/lib/workflow";
const uuid = z.string().uuid();
const term = z
  .string()
  .trim()
  .max(120)
  .regex(/^[\p{L},\p{M}\p{N} +'-]*$/u);
const query = z
  .object({
    page: z.coerce.number().int().min(1).max(100000).default(1),
    status: z.enum(stages).optional(),
    service: z.enum(services).optional(),
    q: term.refine((v) => !v.includes(",")).optional(),
    area: term.optional(),
  })
  .strict();
async function getTicket(id: string, token: string) {
  const { data } = await api<Ticket[]>("/rest/v1/requests?id=eq." + id, token);
  if (!data.length) throw new Failure(404, "Request not found.");
  return data[0];
}
export async function GET(request: Request) {
  return handle(async () => {
    const { token } = await staff();
    const params = new URL(request.url).searchParams;
    if (params.has("id")) {
      const id = uuid.safeParse(params.get("id"));
      if (!id.success) throw new Failure(400, "Invalid request ID.");
      const ticket = await getTicket(id.data, token);
      const [providers, events, assignments] = await Promise.all([
        api<Provider[]>("/rest/v1/providers?order=name", token),
        api<Detail["events"]>(
          "/rest/v1/status_events?request_id=eq." +
            ticket.id +
            "&order=changed_at.desc",
          token,
        ),
        api<Detail["assignments"]>(
          "/rest/v1/assignments?request_id=eq." +
            ticket.id +
            "&order=assigned_at.desc",
          token,
        ),
      ]);
      return reply({
        ticket,
        providers: providers.data,
        events: events.data,
        assignments: assignments.data,
      });
    }
    const parsed = query.safeParse(Object.fromEntries(params));
    if (!parsed.success)
      throw new Failure(
        400,
        "Check your filters. Use letters, numbers or spaces.",
      );
    const { page, status, service, q, area } = parsed.data;
    const p = new URLSearchParams({
      order: "created_at.desc,id.desc",
      limit: "10",
      offset: String((page - 1) * 10),
    });
    if (status) p.set("status", "eq." + status);
    if (service) p.set("service_type", "eq." + service);
    if (area) p.set("city_area", "ilike.*" + area + "*");
    if (q) {
      if (uuid.safeParse(q).success) p.set("id", "eq." + q);
      else p.set("or", "(name.ilike.*" + q + "*,phone.ilike.*" + q + "*)");
    }
    const result = await api<Ticket[]>(
      "/rest/v1/requests?" + p,
      token,
      "GET",
      undefined,
      "count=exact",
    );
    return reply({ rows: result.data, total: result.total });
  });
}
const action = z.union([
  z.object({ id: uuid, status: z.enum(stages) }).strict(),
  z.object({ id: uuid, provider: uuid }).strict(),
]);
export async function PATCH(request: Request) {
  return handle(async () => {
    const { token } = await staff();
    const input = await body(request, action);
    const ticket = await getTicket(input.id, token);
    if ("status" in input) {
      if (!canAdvance(ticket.status, input.status))
        throw new Failure(409, "Invalid status change.");
      const { data } = await api<Ticket[]>(
        "/rest/v1/requests?id=eq." + ticket.id + "&status=eq." + ticket.status,
        token,
        "PATCH",
        { status: input.status },
        "return=representation",
      );
      if (!data.length)
        throw new Failure(409, "Request changed. Refresh and try again.");
    } else {
      const [providers, current] = await Promise.all([
        api<Provider[]>("/rest/v1/providers?id=eq." + input.provider, token),
        api<{ provider_id: string }[]>(
          "/rest/v1/assignments?request_id=eq." +
            ticket.id +
            "&unassigned_at=is.null",
          token,
        ),
      ]);
      if (
        !providers.data.length ||
        !canAssign(ticket, providers.data[0], current.data[0]?.provider_id)
      )
        throw new Failure(409, "Provider cannot be assigned.");
      await api("/rest/v1/rpc/assign_provider", token, "POST", {
        p_request_id: ticket.id,
        p_provider_id: input.provider,
      });
    }
    return reply({ success: true });
  });
}

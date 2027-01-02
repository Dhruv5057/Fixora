export const stages = ["new", "contacted", "matched", "closed"] as const;
export type Stage = (typeof stages)[number];
export function nextStage(status: Stage) {
  const i = stages.indexOf(status);
  return i < 0 ? undefined : (stages[i + 1] as Stage | undefined);
}
export function canAdvance(current: Stage, target: Stage) {
  return nextStage(current) === target;
}
export type Ticket = {
  id: string;
  name: string;
  phone: string;
  service_type: string;
  city_area: string;
  preferred_date: string;
  language: string;
  notes: string | null;
  status: Stage;
  created_at: string;
};
export type Provider = Pick<
  Ticket,
  "id" | "name" | "phone" | "city_area" | "service_type" | "language"
> & { is_active: boolean };
export function canAssign(
  ticket: Pick<Ticket, "status" | "service_type">,
  provider: Pick<Provider, "id" | "is_active" | "service_type">,
  current?: string,
) {
  return (
    stages.includes(ticket.status) &&
    ticket.status !== "closed" &&
    provider.is_active &&
    provider.service_type === ticket.service_type &&
    provider.id !== current
  );
}
export type Detail = {
  ticket: Ticket;
  providers: Provider[];
  events: {
    old_status: Stage | null;
    new_status: Stage;
    changed_at: string;
    changed_by: string | null;
  }[];
  assignments: {
    provider_id: string;
    assigned_by: string;
    assigned_at: string;
    unassigned_at: string | null;
  }[];
};

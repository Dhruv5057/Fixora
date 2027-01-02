import { cookies } from "next/headers";
import { z } from "zod";
export class Failure extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export function reply(data: unknown, status = 200) {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}
export async function handle(run: () => Promise<Response>) {
  try {
    return await run();
  } catch (e) {
    if (e instanceof Failure)
      return reply({ success: false, message: e.message }, e.status);
    return reply(
      {
        success: false,
        message:
          "Service unavailable. Check the server configuration and try again.",
      },
      503,
    );
  }
}
export async function body<T extends z.ZodTypeAny>(
  r: Request,
  schema: T,
): Promise<z.output<T>> {
  const origin = r.headers.get("origin");
  if (origin && origin !== new URL(r.url).origin)
    throw new Failure(403, "Invalid origin.");
  if (r.headers.get("content-type")?.split(";")[0] !== "application/json")
    throw new Failure(415, "Expected JSON.");
  const parsed = schema.safeParse(await r.json().catch(() => null));
  if (!parsed.success) throw new Failure(400, "Check the submitted fields.");
  return parsed.data;
}
export async function api<T>(
  path: string,
  token = "",
  method = "GET",
  data?: unknown,
  prefer = "",
) {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, ""),
    apikey = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !apikey)
    throw new Failure(503, "Supabase configuration missing.");
  const response = await fetch(url + path, {
    method,
    headers: {
      apikey,
      ...(token ? { Authorization: "Bearer " + token } : {}),
      "Content-Type": "application/json",
      Prefer: prefer,
    },
    cache: "no-store",
    body: data === undefined ? undefined : JSON.stringify(data),
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) {
    if (
      path.startsWith("/auth/v1/token") &&
      [400, 401, 422].includes(response.status)
    )
      throw new Failure(401, "Incorrect email or password.");
    if (
      response.status === 401 ||
      (path === "/auth/v1/user" && response.status === 403)
    )
      throw new Failure(401, "Sign in again.");
    if (response.status === 403) throw new Failure(403, "Permission denied.");
    if (response.status === 429)
      throw new Failure(429, "Too many attempts. Try again later.");
    if ([409, 400].includes(response.status) && method !== "GET")
      throw new Failure(409, "Change rejected. Refresh and check the request.");
    throw new Failure(502, "Database operation failed.");
  }
  const raw = await response.text();
  return {
    data: (raw ? JSON.parse(raw) : null) as T,
    total: Number(response.headers.get("content-range")?.split("/")[1] || 0),
  };
}
export async function staff(session?: string) {
  const token = session ?? (await cookies()).get("fixora")?.value;
  if (!token) throw new Failure(401, "Sign in first.");
  const user = await api<{ id: string }>("/auth/v1/user", token);
  const profile = await api<{ name: string }[]>(
    "/rest/v1/staff?select=name&id=eq." + user.data.id + "&is_active=eq.true",
    token,
  );
  if (!profile.data.length)
    throw new Failure(403, "Active staff access required.");
  return { token, name: profile.data[0].name };
}

import { api, body, handle, reply } from "@/lib/staff-api";
import { cookies } from "next/headers";
import { z } from "zod";
export async function POST(request: Request) {
  return handle(async () => {
    await body(request, z.object({}).strict());
    const jar = await cookies(),
      token = jar.get("fixora")?.value;
    jar.delete("fixora");
    if (token)
      await api("/auth/v1/logout?scope=local", token, "POST").catch(() => null);
    return reply({ success: true });
  });
}

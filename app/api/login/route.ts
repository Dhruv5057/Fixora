import { api, body, handle, reply, staff } from "@/lib/staff-api";
import { cookies } from "next/headers";
import { z } from "zod";
export async function POST(request: Request) {
  return handle(async () => {
    const input = await body(
      request,
      z
        .object({
          email: z.string().trim().email().max(254),
          password: z.string().min(1).max(1024),
        })
        .strict(),
    );
    const { data } = await api<{ access_token: string; expires_in: number }>(
      "/auth/v1/token?grant_type=password",
      "",
      "POST",
      input,
    );
    await staff(data.access_token);
    (await cookies()).set("fixora", data.access_token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: data.expires_in,
    });
    return reply({ success: true });
  });
}

import { redirect } from "next/navigation";
import { staff, Failure } from "@/lib/staff-api";
import Console from "./Console";
export default async function Dashboard() {
  const session = await staff().catch((e) => {
    if (e instanceof Failure && [401, 403].includes(e.status))
      redirect("/login");
    return null;
  });
  if (!session)
    return (
      <main className="ops p-10">
        Staff service unavailable.{" "}
        <a className="underline" href="/dashboard">
          Retry
        </a>
      </main>
    );
  return <Console name={session.name} />;
}

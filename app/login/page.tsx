"use client";
import Link from "next/link";
import { useState } from "react";
import { House } from "lucide-react";
export default function Login() {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  return (
    <main className="ops grid place-items-center p-5">
      <form
        className="panel grid w-full max-w-sm gap-5 shadow-sm"
        onSubmit={async (e) => {
          e.preventDefault();
          const data = Object.fromEntries(new FormData(e.currentTarget));
          setBusy(true);
          setError("");
          try {
            const res = await fetch("/api/login", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(data),
            });
            if (res.ok) {
              location.replace("/dashboard");
              return;
            }
            setError((await res.json()).message);
          } catch {
            setError("Unable to sign in. Try again.");
          }
          setBusy(false);
        }}
      >
        <Link href="/" className="flex gap-2 text-violet-700 font-bold">
          <House /> Fixora
        </Link>
        <h1 className="text-3xl font-bold">Staff login</h1>
        <label>
          Email
          <input name="email" required type="email" autoComplete="username" />
        </label>
        <label>
          Password
          <input
            name="password"
            required
            type="password"
            autoComplete="current-password"
          />
        </label>
        {error && (
          <p role="alert" className="text-red-700">
            {error}
          </p>
        )}
        <button disabled={busy} className="action">
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </main>
  );
}

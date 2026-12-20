"use client";
import { useActionState } from "react";
import { login } from "@/app/(admin)/admin/_actions/site";
import type { ActionState } from "@/lib/admin";

export function LoginForm({ from }: { from: string }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(login, null);
  return (
    <form action={action} className="grid gap-3">
      <input type="hidden" name="from" value={from} />
      <label className="field" htmlFor="email">Email<input id="email" name="email" type="email" className="input" required autoComplete="username" /></label>
      <label className="field" htmlFor="password">Password<input id="password" name="password" type="password" className="input" required autoComplete="current-password" /></label>
      {state && !state.ok ? <p className="notice notice-err" role="alert">{state.message}</p> : null}
      <button className="btn btn-primary" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}

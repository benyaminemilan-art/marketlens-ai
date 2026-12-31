"use client";
import { useActionState } from "react";
import { signIn } from "@/app/actions";
import type { Dict } from "@/lib/i18n";

export function LoginForm({ t }: { t: Dict }) {
  const [failed, action, pending] = useActionState(signIn, false);
  return (
    <form action={action} className="flex flex-col gap-3">
      <input className="field" name="email" type="email" required placeholder={t.email} autoComplete="username" />
      <input className="field" name="password" type="password" required placeholder={t.password} autoComplete="current-password" />
      {failed && <p role="alert" className="text-red-700">{t.loginFailed}</p>}
      <button className="btn" disabled={pending}>{t.signIn}</button>
    </form>
  );
}

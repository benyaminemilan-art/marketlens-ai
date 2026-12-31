"use client";
import { useActionState } from "react";
import { importBackup } from "@/app/import-action";
import type { Dict } from "@/lib/i18n";

export function ImportForm({ t }: { t: Dict }) {
  const [state, action, pending] = useActionState(importBackup, "");
  return (
    <form action={action} className="space-y-2">
      <label className="block text-sm">{t.importJson}<input className="field py-2" type="file" name="file" accept="application/json" required /></label>
      <button className="btn-light" disabled={pending}>{t.importJson}</button>
      {state && <p role="status">{state === "ok" ? t.imported : t.importFailed}</p>}
    </form>
  );
}

"use client";
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createObservation, updateObservation } from "@/app/actions";
import { label, type Refs } from "@/lib/data";
import type { Dict, Lang } from "@/lib/i18n";
import type { ObservationInput } from "@/lib/schema";
import { todayAlgiers } from "@/lib/text";

type Draft = ObservationInput;
const DRAFT = "ml.draft", LAST = "ml.last";
const read = (k: string) => { try { return JSON.parse(localStorage.getItem(k) ?? "null"); } catch { return null; } };
const write = (k: string, v: unknown) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch {} };

const blank = (): Draft => ({
  id: crypto.randomUUID(), observed_on: todayAlgiers(), area_id: "", product_id: "", package_size_id: "",
  source: "retailer", retailer_id: null, feedback_category_id: "", statement: "", severity: null, follow_up_notes: null,
});

export function ObservationForm({ refs, t, lang, initial }: { refs: Refs; t: Dict; lang: Lang; initial?: Draft }) {
  const [v, setV] = useState<Draft | null>(initial ?? null);
  const [status, setStatus] = useState("");
  const [pending, start] = useTransition();
  const router = useRouter();

  // A new entry restores the unsent draft, or else repeats the last choices.
  useEffect(() => {
    if (initial) return;
    const draft = read(DRAFT) as Draft | null;
    setV(draft ?? { ...blank(), ...read(LAST) });
  }, [initial]);
  useEffect(() => { if (!initial && v?.statement) write(DRAFT, v); }, [v, initial]);

  if (!v) return null;
  const set = (patch: Partial<Draft>) => { setStatus(""); setV({ ...v, ...patch }); };
  const sizes = refs.sizes.filter((s) => s.product_id === v.product_id);
  const retailers = refs.retailers.filter((r) => r.area_id === v.area_id);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const complete = v.area_id && v.product_id && v.package_size_id && v.feedback_category_id && v.statement.trim()
      && (v.source === "field_observation" || v.retailer_id);
    if (!complete) return setStatus(t.missing);
    start(async () => {
      try {
        const result = initial ? await updateObservation(v) : await createObservation(v);
        if (!result.ok) return setStatus(t.saveFailed);
        if (initial) return router.push("/observations");
        const { area_id, product_id, package_size_id, source, retailer_id, feedback_category_id } = v;
        const last = { area_id, product_id, package_size_id, source, retailer_id, feedback_category_id };
        write(DRAFT, null); write(LAST, last);
        setV({ ...blank(), ...last });
        setStatus(t.saved);
      } catch { setStatus(t.saveFailed); }
    });
  };

  const chips = <T extends string | number | null>(title: string, items: [T, string][], value: T, pick: (x: T) => void) => (
    <fieldset>
      <legend className="mb-1 text-sm font-semibold">{title}</legend>
      <div className="flex flex-wrap gap-2">
        {items.map(([key, name]) => (
          <button type="button" key={String(key)} aria-pressed={value === key} onClick={() => pick(key)}
            className={`min-h-11 rounded-full border px-4 ${value === key ? "border-navy bg-navy text-white" : "border-slate-300 bg-white"}`}>
            <bdi>{name}</bdi>
          </button>
        ))}
      </div>
    </fieldset>
  );

  return (
    <form onSubmit={submit} className="space-y-4">
      <label className="block">
        <span className="mb-1 block text-sm font-semibold">{t.statement}</span>
        <textarea className="field min-h-32 py-2" dir="auto" autoFocus={!initial} value={v.statement}
          placeholder={t.statementHint} onChange={(e) => set({ statement: e.target.value })} />
      </label>
      {chips(t.feedback, refs.feedbacks.map((f) => [f.id, label(f, lang)]), v.feedback_category_id, (x) => set({ feedback_category_id: x }))}
      {chips(t.area, refs.areas.map((a) => [a.id, label(a, lang)]), v.area_id, (x) => set({ area_id: x, retailer_id: x === v.area_id ? v.retailer_id : null }))}
      <label className="block">
        <span className="mb-1 block text-sm font-semibold">{t.product}</span>
        <select className="field" value={v.product_id}
          onChange={(e) => {
            const only = refs.sizes.filter((s) => s.product_id === e.target.value);
            set({ product_id: e.target.value, package_size_id: only.length === 1 ? only[0].id : "" });
          }}>
          <option value="">—</option>
          {refs.categories.map((c) => (
            <optgroup key={c.id} label={label(c, lang)}>
              {refs.products.filter((p) => p.category_id === c.id).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </optgroup>
          ))}
        </select>
      </label>
      {chips(t.size, sizes.map((s) => [s.id, s.label]), v.package_size_id, (x) => set({ package_size_id: x }))}
      {chips(t.source, (["retailer", "consumer_via_retailer", "field_observation"] as const).map((s) => [s, t[s]]), v.source, (x) => set({ source: x }))}
      {chips(t.retailerCode, retailers.map((r) => [r.id, r.code]), v.retailer_id, (x) => set({ retailer_id: x === v.retailer_id ? null : x }))}
      <details className="card" open={!!initial}>
        <summary className="cursor-pointer font-semibold">{t.more}</summary>
        <div className="mt-3 space-y-3">
          <label className="block"><span className="text-sm">{t.date}</span>
            <input type="date" className="field" required value={v.observed_on} onChange={(e) => set({ observed_on: e.target.value })} /></label>
          {chips<number | null>(t.severity, [[1, t.low], [2, t.medium], [3, t.high]], v.severity, (x) => set({ severity: x === v.severity ? null : x }))}
          <label className="block"><span className="text-sm">{t.notes}</span>
            <textarea className="field min-h-20 py-2" dir="auto" value={v.follow_up_notes ?? ""} onChange={(e) => set({ follow_up_notes: e.target.value || null })} /></label>
        </div>
      </details>
      <p role="status" className="min-h-6 text-center font-semibold">{status}</p>
      <button className="btn sticky bottom-3 w-full" disabled={pending}>{pending ? t.saving : t.save}</button>
    </form>
  );
}

import { notFound } from "next/navigation";
import { z } from "zod";
import { setDeleted } from "@/app/actions";
import { AnalysisPanel } from "@/components/AnalysisPanel";
import { ObservationForm } from "@/components/ObservationForm";
import { loadRefs } from "@/lib/data";
import { getLang } from "@/lib/lang";
import { requireUser } from "@/lib/supabase";

export default async function Detail({ params }: { params: Promise<{ id: string }> }) {
  const db = await requireUser();
  const { lang, t } = await getLang();
  const id = z.guid().safeParse((await params).id);
  if (!id.success) notFound();
  const [{ data: o }, { data: history }, { data: analyses }, refs] = await Promise.all([
    db.from("observations").select("*").eq("id", id.data).maybeSingle(),
    db.from("observation_revisions").select("*").eq("observation_id", id.data).order("id", { ascending: false }),
    db.from("observation_ai_analyses").select("*").eq("observation_id", id.data).order("created_at", { ascending: false }).limit(1),
    loadRefs(db),
  ]);
  if (!o) notFound();
  const initial = {
    id: o.id, observed_on: o.observed_on, area_id: o.area_id, product_id: o.product_id, package_size_id: o.package_size_id,
    source: o.source, retailer_id: o.retailer_id, feedback_category_id: o.feedback_category_id,
    statement: o.statement, severity: o.severity, follow_up_notes: o.follow_up_notes,
  };
  // A sample entry may only use sample retailers, a real one only real retailers.
  const scoped = { ...refs, retailers: refs.retailers.filter((r) => r.is_sample === o.is_sample) };

  return (
    <>
      {o.is_sample && <span className="badge">{t.sample}</span>}
      <ObservationForm refs={scoped} t={t} lang={lang} initial={initial} />
      <AnalysisPanel row={analyses?.[0]} observation={o} t={t} lang={lang} />
      <form action={setDeleted.bind(null, o.id, !o.deleted_at)}>
        <button className="btn-light w-full text-red-700">{o.deleted_at ? t.restore : t.del}</button>
      </form>
      {!!history?.length && (
        <details className="card">
          <summary className="font-semibold">{t.history} ({history.length})</summary>
          {history.map((h) => (
            <div key={h.id} className="mt-3 border-t pt-2">
              <p className="text-xs text-slate-500"><bdi>{new Date(h.changed_at).toLocaleString("fr-DZ", { timeZone: "Africa/Algiers" })}</bdi></p>
              <p dir="auto" className="whitespace-pre-wrap">{h.previous.statement}</p>
            </div>
          ))}
        </details>
      )}
    </>
  );
}

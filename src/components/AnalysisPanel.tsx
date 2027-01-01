import { analysisResult, isStale } from "@/lib/analysis";
import type { Dict, Lang } from "@/lib/i18n";

export function AnalysisPanel({ row, observation, t, lang }: { row: any; observation: any; t: Dict; lang: Lang }) {
  const parsed = analysisResult.safeParse(row?.result);
  const note = (message: string) => (
    <section className="card"><h2 className="font-semibold">{t.analysis}</h2><p className="mt-2 text-sm text-slate-600">{message}</p></section>
  );
  if (!row) return note(t.noAnalysis);
  if (row.status === "pending") return note(t.analysisPending);
  if (row.status === "failed" || !parsed.success) return note(t.analysisFailed);

  const r = parsed.data;
  const block = (title: string, body: React.ReactNode) => (
    <div className="mt-3"><h3 className="text-sm font-semibold text-slate-500">{title}</h3>{body}</div>
  );
  const quotes = (list: string[]) => list.map((q, i) => <blockquote key={i} dir="auto" className="border-s-4 border-slate-300 ps-2">{q}</blockquote>);

  return (
    <section className="card">
      <h2 className="font-semibold">{t.analysis}</h2>
      <p className="text-xs text-slate-500">{t.aiWarning} · <bdi>{row.model}</bdi></p>
      {isStale(row, observation) && <p className="badge mt-2 inline-block">{t.stale}</p>}
      {block(t.sentiment, <p>{t[r.sentiment]}</p>)}
      {block(t.mainIssue, <p>{r.main_issue[lang]}</p>)}
      {!!r.customer_statements.length && block(t.customerSaid, quotes(r.customer_statements))}
      {r.customer_objection && block(t.objection, <p>{r.customer_objection[lang]}</p>)}
      {!!r.hypotheses.length && block(t.hypotheses, r.hypotheses.map((h, i) => (
        <div key={i} className="mt-2 rounded-xl bg-amber-50 p-3">
          <span className="badge">{t.hypothesis} · {t.confidence}: {t[h.confidence]}</span>
          <p className="mt-1">{h.text[lang]}</p>
          <p className="mt-1 text-sm text-slate-600">{t.verify}: {h.check[lang]}</p>
        </div>
      )))}
      {block(t.productContext, <p>{r.product_context[lang]}</p>)}
      {block(t.marketContext, <p>{r.market_context[lang]}</p>)}
      {block(t.fieldAction, <p>{r.field_action[lang]}</p>)}
      {!!r.evidence.length && block(t.evidence, quotes(r.evidence))}
      {block(t.uncertainty, <p>{r.uncertainty[lang]}</p>)}
      {!!r.missing_information.length && block(t.missingInfo,
        <ul className="list-disc ps-5">{r.missing_information.map((m, i) => <li key={i}>{m[lang]}</li>)}</ul>)}
    </section>
  );
}

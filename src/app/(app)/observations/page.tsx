import Link from "next/link";
import { label, loadRefs } from "@/lib/data";
import { getLang } from "@/lib/lang";
import { requireUser } from "@/lib/supabase";
import { escapeLike, normalizeText } from "@/lib/text";

const SIZE = 30;

export default async function List({ searchParams }: { searchParams: Promise<{ q?: string; page?: string; deleted?: string }> }) {
  const db = await requireUser();
  const { lang, t } = await getLang();
  const { q = "", page = "1", deleted } = await searchParams;
  const n = Math.max(1, Number.parseInt(page) || 1);

  let query = db.from("observations").select("*").order("observed_on", { ascending: false })
    .order("created_at", { ascending: false }).range((n - 1) * SIZE, n * SIZE);
  query = deleted ? query.not("deleted_at", "is", null) : query.is("deleted_at", null);
  if (q) query = query.ilike("search_text", `%${escapeLike(normalizeText(q))}%`);
  const [{ data, error }, refs] = await Promise.all([query, loadRefs(db)]);
  if (error) throw new Error(error.message);
  const href = (p: number) => `?${new URLSearchParams({ q, page: String(p), ...(deleted ? { deleted } : {}) })}`;

  return (
    <>
      <form className="flex gap-2">
        <input className="field" name="q" defaultValue={q} dir="auto" placeholder={t.search} />
        {deleted && <input type="hidden" name="deleted" value="1" />}
        <button className="btn" aria-label={t.search}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>
        </button>
      </form>
      <Link className="underline" href={deleted ? "/observations" : "?deleted=1"}>{deleted ? t.observations : t.deleted}</Link>
      {!data.length && <p className="card">{t.noResults}</p>}
      {data.slice(0, SIZE).map((o) => (
        <Link key={o.id} href={`/observations/${o.id}`} className="card block">
          {o.is_sample && <span className="badge">{t.sample}</span>}
          <p dir="auto" className="whitespace-pre-wrap text-lg">{o.statement}</p>
          <p className="mt-2 text-sm text-slate-600">
            <bdi>{o.observed_on}</bdi> · <bdi>{label(refs.areas.find((a) => a.id === o.area_id), lang)}</bdi>
            {" · "}<bdi>{refs.products.find((p) => p.id === o.product_id)?.name}</bdi>
            {" · "}<bdi>{refs.sizes.find((s) => s.id === o.package_size_id)?.label}</bdi>
            {" · "}{label(refs.feedbacks.find((f) => f.id === o.feedback_category_id), lang)}
          </p>
        </Link>
      ))}
      <div className="flex justify-between">
        {n > 1 ? <Link className="btn-light" href={href(n - 1)}>{t.newer}</Link> : <span />}
        {data.length > SIZE && <Link className="btn-light" href={href(n + 1)}>{t.older}</Link>}
      </div>
    </>
  );
}

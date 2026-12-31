import { addRef, loadSample, removeSample, seedFeedback } from "@/app/actions";
import { ImportForm } from "@/components/ImportForm";
import { label, loadRefs, type Named } from "@/lib/data";
import { getLang } from "@/lib/lang";
import { requireUser } from "@/lib/supabase";

export default async function Settings({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const db = await requireUser();
  const { lang, t } = await getLang();
  const r = await loadRefs(db);
  const { error } = await searchParams;

  const section = (title: string, table: Parameters<typeof addRef>[0], items: string[], fields: React.ReactNode) => (
    <details className="card">
      <summary className="font-semibold">{title} ({items.length})</summary>
      <ul className="my-2 flex flex-wrap gap-2">{items.map((x, i) => <li key={i} className="rounded-full bg-slate-100 px-3 py-1"><bdi>{x}</bdi></li>)}</ul>
      <form action={addRef.bind(null, table)} className="space-y-2">{fields}<button className="btn w-full">{t.add}</button></form>
    </details>
  );
  const names = (optionalFr = true) => (<>
    <input className="field" name="name_ar" required placeholder={t.nameAr} />
    <input className="field" name="name_fr" required={!optionalFr} placeholder={t.nameFr} dir="ltr" />
  </>);
  const select = (name: string, title: string, options: [string, string][]) => (
    <select className="field" name={name} required defaultValue="">
      <option value="" disabled>{title}</option>
      {options.map(([v, x]) => <option key={v} value={v}>{x}</option>)}
    </select>
  );
  const list = (x: Named[]) => x.map((i) => label(i, lang));

  return (
    <>
      {error && <p role="alert" className="card text-red-700">{t.failed}</p>}
      {section(t.areas, "areas", list(r.areas), names())}
      {section(t.categories, "product_categories", list(r.categories), names())}
      {section(t.products, "products", r.products.map((p) => p.name), <>
        {select("category_id", t.category, r.categories.map((c) => [c.id, label(c, lang)]))}
        <input className="field" name="name" required placeholder={t.name} />
      </>)}
      {section(t.sizes, "package_sizes", r.sizes.map((s) => `${r.products.find((p) => p.id === s.product_id)?.name} · ${s.label}`), <>
        {select("product_id", t.product, r.products.map((p) => [p.id, p.name]))}
        <input className="field" name="label" required placeholder={t.size} />
      </>)}
      {section(t.retailers, "retailers", r.retailers.map((x) => x.code), <>
        {select("area_id", t.area, r.areas.map((a) => [a.id, label(a, lang)]))}
        <input className="field" name="code" required maxLength={30} placeholder={t.retailerCode} />
      </>)}
      {section(t.feedbacks, "feedback_categories", list(r.feedbacks), names(false))}
      {!r.feedbacks.length && <form action={seedFeedback}><button className="btn w-full">{t.add}: {t.feedbacks}</button></form>}
      <section className="card space-y-3">
        <h2 className="font-semibold">{t.export}</h2>
        <div className="flex flex-wrap gap-2">
          <a className="btn-light" href="/api/export?format=csv">{t.csv}</a>
          <a className="btn-light" href="/api/export?format=json">{t.json}</a>
        </div>
        <ImportForm t={t} />
      </section>
      <section className="card flex flex-wrap gap-2">
        <span className="badge w-full">{t.sample}</span>
        <form action={loadSample}><button className="btn-light">{t.loadSample}</button></form>
        <form action={removeSample}><button className="btn-light">{t.removeSample}</button></form>
      </section>
    </>
  );
}

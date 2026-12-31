import { BACKUP_TABLES } from "@/lib/backup";
import { fetchAll, loadRefs } from "@/lib/data";
import { isSampleId } from "@/lib/sample";
import { requireUser } from "@/lib/supabase";
import { csvCell, todayAlgiers } from "@/lib/text";

const file = (body: string, type: string, name: string) =>
  new Response(body, { headers: {
    "content-type": `${type}; charset=utf-8`, "content-disposition": `attachment; filename="${name}"`, "cache-control": "no-store",
  } });

export async function GET(request: Request) {
  const db = await requireUser();
  const stamp = todayAlgiers();

  if (new URL(request.url).searchParams.get("format") === "json") {
    const tables: Record<string, any[]> = {};
    for (const t of BACKUP_TABLES) tables[t] = await fetchAll(db, t);
    // Sample rows are left out of backups.
    const sampleObs = new Set(tables.observations.filter((o) => o.is_sample).map((o) => o.id));
    for (const t of BACKUP_TABLES)
      tables[t] = tables[t].filter((r) => !r.is_sample && !(typeof r.id === "string" && isSampleId(r.id)) && !sampleObs.has(r.observation_id));
    return file(JSON.stringify({ version: 1, exported_at: new Date().toISOString(), tables }), "application/json", `marketlens-${stamp}.json`);
  }

  const [all, r] = await Promise.all([fetchAll(db, "observations"), loadRefs(db)]);
  const by = <T extends { id: string }>(list: T[]) => new Map(list.map((x) => [x.id, x]));
  const areas = by(r.areas), products = by(r.products), sizes = by(r.sizes), cats = by(r.categories), fb = by(r.feedbacks), shops = by(r.retailers);
  const header = ["date", "area", "product_category", "product", "package_size", "source", "retailer_code", "feedback_category", "statement", "severity", "notes"];
  const rows = all.filter((o) => !o.is_sample && !o.deleted_at)
    .sort((a, b) => b.observed_on.localeCompare(a.observed_on))
    .map((o) => [
      o.observed_on, areas.get(o.area_id)?.name_ar, cats.get(products.get(o.product_id)?.category_id ?? "")?.name_ar,
      products.get(o.product_id)?.name, sizes.get(o.package_size_id)?.label, o.source, shops.get(o.retailer_id)?.code,
      fb.get(o.feedback_category_id)?.name_ar, o.statement, o.severity, o.follow_up_notes,
    ]);
  // The BOM makes Excel read Arabic correctly.
  return file("\uFEFF" + [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n"), "text/csv", `marketlens-${stamp}.csv`);
}

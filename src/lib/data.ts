import type { SupabaseClient } from "@supabase/supabase-js";

export type Named = { id: string; name_ar: string; name_fr: string | null };
export type Refs = {
  areas: Named[]; categories: Named[];
  products: { id: string; category_id: string; name: string }[];
  sizes: { id: string; product_id: string; label: string }[];
  retailers: { id: string; code: string; area_id: string; is_sample: boolean }[];
  feedbacks: (Named & { key: string })[];
};

/** Reads past the API's 1000-row cap. */
export async function fetchAll<T = any>(db: SupabaseClient, table: string): Promise<T[]> {
  const out: T[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db.from(table).select("*").order("id").range(from, from + 999);
    if (error) throw new Error(error.message);
    out.push(...(data as T[]));
    if (data.length < 1000) return out;
  }
}

export async function loadRefs(db: SupabaseClient): Promise<Refs> {
  const [areas, categories, products, sizes, retailers, feedbacks] = await Promise.all(
    ["areas", "product_categories", "products", "package_sizes", "retailers", "feedback_categories"].map((t) => fetchAll(db, t)),
  );
  const order = ["price", "availability", "quality", "taste", "packaging", "size", "competitor", "promotion", "delivery"];
  const rank = (key: string) => (key === "other" ? 99 : order.indexOf(key) === -1 ? 50 : order.indexOf(key));
  feedbacks.sort((a, b) => rank(a.key) - rank(b.key));
  return { areas, categories, products, sizes, retailers, feedbacks };
}

export const label = (x: Named | undefined, lang: string) => (x ? (lang === "fr" && x.name_fr) || x.name_ar : "");

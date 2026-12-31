"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser, supabaseServer } from "@/lib/supabase";
import { observationSchema } from "@/lib/schema";
import { SAMPLE } from "@/lib/sample";
import { todayAlgiers } from "@/lib/text";

export async function signIn(_: boolean, form: FormData) {
  const db = await supabaseServer();
  const { error } = await db.auth.signInWithPassword({
    email: String(form.get("email")), password: String(form.get("password")),
  });
  if (error) return true;
  redirect("/capture");
}

export async function signOut() {
  await (await supabaseServer()).auth.signOut();
  redirect("/login");
}

export async function toggleLang() {
  const store = await cookies();
  store.set("lang", store.get("lang")?.value === "fr" ? "ar" : "fr", { maxAge: 31536000, path: "/" });
}

export async function createObservation(input: unknown, method: "typed" | "keyboard_dictation" = "typed") {
  const db = await requireUser();
  const parsed = observationSchema.safeParse(input);
  if (!parsed.success) return { ok: false };
  // Same id twice (double tap, retry) is ignored instead of creating a second row.
  const { error } = await db.from("observations")
    .upsert({ ...parsed.data, input_method: method }, { onConflict: "id", ignoreDuplicates: true });
  if (error) return { ok: false };
  revalidatePath("/observations");
  return { ok: true };
}

export async function updateObservation(input: unknown) {
  const db = await requireUser();
  const parsed = observationSchema.safeParse(input);
  if (!parsed.success) return { ok: false };
  const { id, ...values } = parsed.data;
  const { data, error } = await db.from("observations").update(values).eq("id", id).select("id");
  if (error || !data.length) return { ok: false };
  revalidatePath("/observations");
  return { ok: true };
}

export async function setDeleted(id: string, deleted: boolean) {
  const db = await requireUser();
  const { error } = await db.from("observations")
    .update({ deleted_at: deleted ? new Date().toISOString() : null }).eq("id", z.guid().parse(id));
  if (error) throw new Error(error.message);
  revalidatePath("/observations");
  redirect("/observations");
}

const text = z.string().trim().min(1).max(120);
const forms = {
  areas: z.object({ name_ar: text, name_fr: text.nullable() }),
  product_categories: z.object({ name_ar: text, name_fr: text.nullable() }),
  products: z.object({ category_id: z.guid(), name: text }),
  package_sizes: z.object({ product_id: z.guid(), label: text }),
  retailers: z.object({ code: text.max(30), area_id: z.guid() }),
  feedback_categories: z.object({ name_ar: text, name_fr: text }),
};

export async function addRef(table: keyof typeof forms, form: FormData) {
  const db = await requireUser();
  if (!Object.hasOwn(forms, table)) return;
  const raw = Object.fromEntries([...form].map(([k, v]) => [k, v === "" ? null : v]));
  const parsed = forms[table].safeParse(raw);
  if (!parsed.success) redirect("/settings?error=1");
  const row: Record<string, unknown> = { ...parsed.data };
  if (table === "feedback_categories") row.key = crypto.randomUUID();
  const { error } = await db.from(table).insert(row);
  if (error) redirect("/settings?error=1");
  revalidatePath("/", "layout");
  redirect("/settings");
}

const DEFAULT_FEEDBACK = [
  ["price", "السعر", "Prix"], ["availability", "التوفر", "Disponibilité"], ["quality", "الجودة", "Qualité"],
  ["taste", "الذوق", "Goût"], ["packaging", "التغليف", "Emballage"], ["size", "حجم العبوة", "Format"],
  ["competitor", "المنافسة", "Concurrence"], ["promotion", "العروض", "Promotion"], ["delivery", "التوزيع", "Livraison"],
  ["other", "أخرى", "Autre"],
];

export async function seedFeedback() {
  const db = await requireUser();
  await db.from("feedback_categories").upsert(
    DEFAULT_FEEDBACK.map(([key, name_ar, name_fr]) => ({ key, name_ar, name_fr })),
    { onConflict: "owner_id,key", ignoreDuplicates: true },
  );
  revalidatePath("/", "layout");
}

export async function loadSample() {
  const db = await requireUser();
  await seedFeedback();
  const { data: fb } = await db.from("feedback_categories").select("id").eq("key", "price").single();
  const put = async (table: string, rows: object | object[]) => {
    const { error } = await db.from(table).upsert(rows, { onConflict: "id", ignoreDuplicates: true });
    if (error) throw new Error(error.message);
  };
  await put("areas", { id: SAMPLE.area, name_ar: "منطقة تجريبية", name_fr: "Zone fictive" });
  await put("product_categories", { id: SAMPLE.category, name_ar: "فئة تجريبية", name_fr: "Catégorie fictive" });
  await put("products", { id: SAMPLE.product, category_id: SAMPLE.category, name: "منتج تجريبي" });
  await put("package_sizes", { id: SAMPLE.size, product_id: SAMPLE.product, label: "250 g" });
  await put("retailers", SAMPLE.retailers.map((id, i) => ({ id, code: `DEMO-${i + 1}`, area_id: SAMPLE.area, is_sample: true })));
  await put("observations", ["السعر مرتفع مقارنة بالمنافس", "الزبون يطلب عبوة أصغر", "Le prix bloque la vente"].map((statement, i) => ({
    id: SAMPLE.observations[i], statement, observed_on: todayAlgiers(), area_id: SAMPLE.area, product_id: SAMPLE.product,
    package_size_id: SAMPLE.size, source: "retailer", retailer_id: SAMPLE.retailers[i % 2], feedback_category_id: fb!.id, is_sample: true,
  })));
  revalidatePath("/", "layout");
}

export async function removeSample() {
  const db = await requireUser();
  const steps = [
    db.from("observations").delete().eq("is_sample", true),
    db.from("retailers").delete().eq("is_sample", true),
    db.from("package_sizes").delete().eq("id", SAMPLE.size),
    db.from("products").delete().eq("id", SAMPLE.product),
    db.from("product_categories").delete().eq("id", SAMPLE.category),
    db.from("areas").delete().eq("id", SAMPLE.area),
  ];
  for (const step of steps) {
    const { error } = await step;
    if (error) throw new Error(error.message);
  }
  revalidatePath("/", "layout");
}

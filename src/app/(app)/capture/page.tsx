import { ObservationForm } from "@/components/ObservationForm";
import { loadRefs } from "@/lib/data";
import { getLang } from "@/lib/lang";
import { isSampleId } from "@/lib/sample";
import { requireUser } from "@/lib/supabase";

export default async function Capture() {
  const db = await requireUser();
  const { lang, t } = await getLang();
  const all = await loadRefs(db);
  // Fictional rows are never offered for real entries.
  const refs = {
    ...all,
    areas: all.areas.filter((x) => !isSampleId(x.id)),
    categories: all.categories.filter((x) => !isSampleId(x.id)),
    products: all.products.filter((x) => !isSampleId(x.id)),
    retailers: all.retailers.filter((x) => !x.is_sample),
  };
  if (!refs.areas.length || !refs.sizes.some((s) => !isSampleId(s.id)) || !refs.feedbacks.length)
    return <p className="card">{t.setupFirst}</p>;
  return <ObservationForm refs={refs} t={t} lang={lang} />;
}

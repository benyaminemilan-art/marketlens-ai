import { cookies } from "next/headers";
import { dict, type Lang } from "./i18n";

export async function getLang() {
  const lang: Lang = (await cookies()).get("lang")?.value === "fr" ? "fr" : "ar";
  return { lang, t: dict[lang] };
}

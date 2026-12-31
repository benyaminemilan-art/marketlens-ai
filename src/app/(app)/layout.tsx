import Link from "next/link";
import { getLang } from "@/lib/lang";
import { requireUser } from "@/lib/supabase";
import { signOut, toggleLang } from "@/app/actions";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  await requireUser();
  const { lang, t } = await getLang();
  return (
    <>
      <header className="bg-navy text-white">
        <div className="mx-auto flex max-w-2xl items-center gap-3 p-3">
          <strong className="me-auto">MarketLens</strong>
          <form action={toggleLang}><button className="min-h-11 px-2">{lang === "ar" ? "Français" : "العربية"}</button></form>
          <form action={signOut}><button className="min-h-11 px-2">{t.signOut}</button></form>
        </div>
        <nav className="mx-auto grid max-w-2xl grid-cols-3 text-center">
          {([["/capture", t.capture], ["/observations", t.observations], ["/settings", t.settings]] as const).map(([href, name]) => (
            <Link key={href} href={href} className="py-3 font-semibold">{name}</Link>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-2xl space-y-4 p-4">{children}</main>
    </>
  );
}

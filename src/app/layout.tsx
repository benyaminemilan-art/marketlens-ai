import "./globals.css";
import { getLang } from "@/lib/lang";

export const metadata = { title: "MarketLens AI", appleWebApp: { capable: true, title: "MarketLens" } };
export const viewport = { themeColor: "#0f1e3d" };

export default async function Root({ children }: { children: React.ReactNode }) {
  const { lang } = await getLang();
  return (
    <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
      <body>{children}</body>
    </html>
  );
}

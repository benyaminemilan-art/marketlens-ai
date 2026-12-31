import { getLang } from "@/lib/lang";
import { LoginForm } from "@/components/LoginForm";

export default async function Login() {
  const { t } = await getLang();
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-4 p-5">
      <h1 className="text-3xl font-bold text-navy">MarketLens AI</h1>
      <LoginForm t={t} />
    </main>
  );
}

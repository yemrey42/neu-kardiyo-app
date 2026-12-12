import Link from "@/components/LocalLink";
import { getLang } from "@/lib/lang";
import { tx } from "@/lib/i18n";

export default async function NotFound() {
  const lang = await getLang();
  return (
    <div className="text-center">
      <h1 className="text-2xl font-bold">{tx(lang, "Sayfa bulunamadı", "Page not found")}</h1>
      <Link href="/" className="mt-4 inline-block text-brand">{tx(lang, "Ana sayfaya dön", "Back to home")}</Link>
    </div>
  );
}

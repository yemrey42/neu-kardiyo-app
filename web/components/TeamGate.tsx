import { LoginForm } from "@/app/[lang]/giris/LoginForm";
import { getLang } from "@/lib/lang";
import { tx } from "@/lib/i18n";

// Girişsiz ziyaretçiye korunan içerik gösterilmez; yalnızca başlık ve giriş formu.
export async function TeamGate({
  next,
  title,
  text,
  note,
}: {
  next: string;
  title?: string;
  text?: string;
  note?: string;
}) {
  const lang = await getLang();
  title ??= tx(lang, "Klinik Çalışmalar", "Clinical Studies");
  text ??= tx(
    lang,
    "Kliniğimizde yürütülen çalışmaların listesi, ayrıntıları ve veri girişi yalnızca yetkili araştırma ekibine açıktır. Devam etmek için ekip e-postanız ve şifrenizle giriş yapın.",
    "The list of studies conducted in our clinic, their details and data entry are open only to the authorised research team. Sign in with your team email and password to continue.",
  );
  note ??= tx(
    lang,
    "Hesabınız yoksa çalışma sorumlusundan erişim isteyin. Sitede yalnızca anonimleştirilmiş veri tutulur.",
    "If you do not have an account, ask the study lead for access. Only anonymised data are stored on the site.",
  );
  return (
    <div className="grid gap-8 md:grid-cols-[1fr_auto] md:items-start">
      <div className="max-w-xl">
        <h1 className="text-3xl font-bold text-slate-900">{title}</h1>
        <p className="mt-2 text-slate-600">{text}</p>
        {note && <p className="mt-4 text-sm text-slate-500">{note}</p>}
      </div>
      <LoginForm next={next} />
    </div>
  );
}

/** Asistan Odası ve Ekokardiyografi Odası'ndaki girişli sayfalar için. */
export async function AssistantGate({ next, title }: { next: string; title: string }) {
  const lang = await getLang();
  return (
    <TeamGate
      next={next}
      title={title}
      text={tx(
        lang,
        "Bu bölüm kliniğimizin asistan ve hekimlerine açıktır. Devam etmek için e-postanız ve şifrenizle giriş yapın.",
        "This section is open to our clinic's residents and physicians. Sign in with your email and password to continue.",
      )}
      note={tx(lang, "Hesabınız yoksa klinik sorumlusundan erişim isteyin.", "If you do not have an account, ask the clinic lead for access.")}
    />
  );
}

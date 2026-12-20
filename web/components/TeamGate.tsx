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
  title ??= tx(lang, "Çalışma Alanı", "Workspace");
  text ??= tx(
    lang,
    "Yetkili ekip girişi. Devam etmek için ekip e-postanız ve şifrenizle giriş yapın.",
    "Authorised team sign-in. Sign in with your team email and password to continue.",
  );
  note ??= tx(
    lang,
    "Hesabınız yoksa klinik sorumlusundan erişim isteyin.",
    "If you do not have an account, ask the clinic lead for access.",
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

/** Asistan Odası ve Eko Odası'ndaki girişli sayfalar için. */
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

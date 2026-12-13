import Link from "@/components/LocalLink";
import type { Metadata } from "next";
import { PageTitle } from "@/components/PageTitle";
import { imagingModules } from "@/lib/content";
import { currentUserEmail } from "@/lib/supabaseServer";
import { getLang } from "@/lib/lang";
import { pick, tx } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  return { title: tx(await getLang(), "Ekokardiyografi Odası", "Echocardiography Room") };
}

export default async function ImagingPage() {
  // Sayfa herkese açık (başlıklar görünür); rapor asistanı ve modüller giriş ister.
  const signedIn = !!(await currentUserEmail());
  const lang = await getLang();
  const open = signedIn ? tx(lang, "Aç →", "Open →") : tx(lang, "🔒 Giriş yaparak aç →", "🔒 Sign in to open →");
  return (
    <>
      <PageTitle tone="emerald" title={tx(lang, "Ekokardiyografi Odası", "Echocardiography Room")} desc={tx(lang, "Ekokardiyografi eğitim modülleri ve araçları.", "Echocardiography training modules and tools.")} />
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {/* Asistan Odası'ndaki bölümün aynısı; iki yerden de ulaşılsın diye burada da var. */}
        <Link
          href="/asistan/vakalar"
          className="group rounded-2xl border border-emerald-200 bg-gradient-to-br from-white to-emerald-100/80 p-6 transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
        >
          <p className="text-xs font-medium uppercase tracking-wide text-emerald-700">{tx(lang, "Vaka soruları", "Case questions")}</p>
          <h2 className="mt-1 text-xl font-semibold text-slate-900">{tx(lang, "Kliniğimizden Vakalar", "Cases from Our Clinic")}</h2>
          <p className="mt-1 text-slate-600">{tx(lang, "Kliniğimizde çekilen eko görüntüleri ve videolarıyla vaka soruları.", "Case questions built on echo images and videos recorded in our clinic.")}</p>
          <span className="mt-4 inline-block text-sm font-medium text-brand">{tx(lang, "Aç →", "Open →")}</span>
        </Link>
        <Link
          href="/eko-odasi/hesaplama"
          className="group rounded-2xl border border-emerald-200 bg-gradient-to-br from-white to-emerald-100/80 p-6 transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
        >
          <p className="text-xs font-medium uppercase tracking-wide text-emerald-700">{tx(lang, "Araç", "Tool")}</p>
          <h2 className="mt-1 text-xl font-semibold text-slate-900">{tx(lang, "Eko Hesaplayıcıları", "Echo Calculators")}</h2>
          <p className="mt-1 text-slate-600">{tx(lang, "Kapak alanı, PISA, LV kütlesi, PA basıncı ve diğer hesaplamalar; kılavuz eşikleriyle yorum.", "Valve area, PISA, LV mass, PA pressure and more, interpreted against guideline cut-offs.")}</p>
          <span className="mt-4 inline-block text-sm font-medium text-brand">{tx(lang, "Aç →", "Open →")}</span>
        </Link>
        <Link
          href="/eko-odasi/diyastolik-fonksiyon"
          className="group rounded-2xl border border-emerald-200 bg-gradient-to-br from-white to-emerald-100/80 p-6 transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
        >
          <p className="text-xs font-medium uppercase tracking-wide text-emerald-700">{tx(lang, "Görsel hesaplayıcı", "Visual calculator")}</p>
          <h2 className="mt-1 text-xl font-semibold text-slate-900">{tx(lang, "Diyastolik Fonksiyon", "Diastolic Function")}</h2>
          <p className="mt-1 text-slate-600">{tx(lang, "Elinizdeki eko ölçümleriyle dolum basıncı ve evre; eksik parametrede ne yapılacağı, AF ve tuzaklar.", "Filling pressure and grade from your echo measurements; what to do when a parameter is missing, AF and pitfalls.")}</p>
          <span className="mt-4 inline-block text-sm font-medium text-brand">{tx(lang, "Aç →", "Open →")}</span>
        </Link>
        <Link
          href="/eko-odasi/rapor-asistani"
          className="group rounded-2xl border border-emerald-200 bg-gradient-to-br from-white to-emerald-100/80 p-6 transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
        >
          <p className="text-xs font-medium uppercase tracking-wide text-emerald-700">{tx(lang, "Yapay zekâ aracı", "AI tool")}</p>
          <h2 className="mt-1 text-xl font-semibold text-slate-900">{tx(lang, "TTE/TEE Rapor Asistanı", "TTE/TEE Report Assistant")}</h2>
          <p className="mt-1 text-slate-600">{tx(lang, "Klinik rapor metnini standart rapora çevirir; sonuç ve düzeltme önerileri ekler.", "Turns a clinical report into a standard report and adds a conclusion and suggested corrections.")}</p>
          <span className="mt-4 inline-block text-sm font-medium text-brand">{open}</span>
        </Link>
        {imagingModules.map((m) => (
          <Link
            key={m.slug}
            href={`/eko-odasi/${m.slug}`}
            className="group rounded-2xl border border-emerald-200 bg-gradient-to-br from-white to-emerald-100/80 p-6 transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
          >
            <p className="text-xs font-medium uppercase tracking-wide text-emerald-700">{pick(lang, m.kind, m.kindEn)}</p>
            <h2 className="mt-1 text-xl font-semibold text-slate-900">{pick(lang, m.title, m.titleEn)}</h2>
            <p className="mt-1 text-slate-600">{pick(lang, m.desc, m.descEn)}</p>
            <span className="mt-4 inline-block text-sm font-medium text-brand">{open}</span>
          </Link>
        ))}
      </div>
    </>
  );
}

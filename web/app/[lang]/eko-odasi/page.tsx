import Link from "@/components/LocalLink";
import type { Metadata } from "next";
import { PageTitle } from "@/components/PageTitle";
import { StudyArt } from "@/components/StudyArt";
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
        {/* Asistan Odası'ndaki kartın aynısı (çizimli, pembe); iki yerden de ulaşılsın diye burada da var. */}
        <Link
          href="/asistan/vakalar"
          className="group overflow-hidden rounded-2xl border border-rose-200 bg-gradient-to-br from-white to-rose-100/80 transition hover:-translate-y-0.5 hover:border-rose-300 hover:shadow-md"
        >
          <div className="overflow-hidden">
            <div className="transition duration-300 group-hover:scale-105">
              <StudyArt slug="vakalar" />
            </div>
          </div>
          <div className="p-6 pt-4">
            <h2 className="text-xl font-semibold text-slate-900">{tx(lang, "Kliniğimizden Vakalar", "Cases from Our Clinic")}</h2>
            <span className="mt-3 inline-block text-sm font-medium text-brand">{tx(lang, "Aç →", "Open →")}</span>
          </div>
        </Link>
        {/* 3B araç: koyu lacivert/gök mavisi kart, diğer araçlardan ayrışsın. */}
        <Link
          href="/eko-odasi/3b-kalp"
          className="group overflow-hidden rounded-2xl border border-sky-200 bg-gradient-to-br from-white to-sky-100/80 transition hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md"
        >
          <div className="relative h-44 overflow-hidden bg-[#09111f]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/araclar/eko-3b/kart.webp" alt="" className="h-full w-full object-cover opacity-90 transition duration-300 group-hover:scale-105" />
            <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2 py-0.5 text-xs font-semibold text-sky-800">3B</span>
          </div>
          <div className="p-6 pt-4">
            <p className="text-xs font-medium uppercase tracking-wide text-sky-700">{tx(lang, "3B etkileşimli araç", "Interactive 3D tool")}</p>
            <h2 className="mt-1 text-xl font-semibold text-slate-900">{tx(lang, "3B Kalp: Kapak ve Şant Hesaplamaları", "3D Heart: Valve and Shunt Calculations")}</h2>
            <p className="mt-1 text-slate-600">{tx(lang, "Kalbi, aort ve mitral kapağı ve kalp içi şantları üç boyutlu inceleyin. Hesaplama ekranları çok yakında.", "Explore the heart, aortic and mitral valves and intracardiac shunts in 3D. Calculation screens coming soon.")}</p>
            <span className="mt-4 inline-block text-sm font-medium text-brand">{tx(lang, "Aç →", "Open →")}</span>
          </div>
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

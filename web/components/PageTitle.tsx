// Sayfa başlığı. "tone" verilirse başlık hafif renkli bir şerit içinde gösterilir;
// her bölümün kendi rengi var (Literatür turkuaz, Eğitim yeşil, Asistanlar mor vb.).
export type Tone = "teal" | "amber" | "emerald" | "violet" | "sky" | "rose";

const TONES: Record<Tone, { panel: string; bar: string }> = {
  teal: { panel: "from-teal-50 via-cyan-50/50 border-teal-100", bar: "bg-teal-500" },
  amber: { panel: "from-amber-50 via-orange-50/40 border-amber-100", bar: "bg-amber-500" },
  emerald: { panel: "from-emerald-50 via-green-50/40 border-emerald-100", bar: "bg-emerald-500" },
  violet: { panel: "from-violet-50 via-fuchsia-50/30 border-violet-100", bar: "bg-violet-500" },
  sky: { panel: "from-sky-50 via-blue-50/40 border-sky-100", bar: "bg-sky-500" },
  rose: { panel: "from-rose-50 via-red-50/30 border-rose-100", bar: "bg-brand" },
};

export function PageTitle({ title, desc, tone }: { title: string; desc?: string; tone?: Tone }) {
  if (!tone) {
    return (
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">{title}</h1>
        {desc && <p className="mt-2 max-w-3xl text-slate-600">{desc}</p>}
      </div>
    );
  }
  const t = TONES[tone];
  return (
    <div className={`mb-8 rounded-2xl border bg-gradient-to-r to-transparent px-6 py-6 sm:px-8 ${t.panel}`}>
      <span className={`block h-1 w-10 rounded-full ${t.bar}`} aria-hidden />
      <h1 className="mt-3 text-3xl font-bold text-slate-900">{title}</h1>
      {desc && <p className="mt-2 max-w-3xl text-slate-600">{desc}</p>}
    </div>
  );
}

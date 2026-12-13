"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "@/components/LocalLink";
import { useLang } from "@/lib/useLang";
import { CALCS, CATEGORIES, type Calc, type CatId, type Level, type T2, type Vals } from "@/lib/echoCalc";

const LEVEL_STYLE: Record<Level, { box: string; dot: string }> = {
  normal: { box: "border-emerald-200 bg-emerald-50 text-emerald-900", dot: "bg-emerald-500" },
  mild: { box: "border-amber-200 bg-amber-50 text-amber-900", dot: "bg-amber-400" },
  moderate: { box: "border-orange-200 bg-orange-50 text-orange-900", dot: "bg-orange-500" },
  severe: { box: "border-red-200 bg-red-50 text-red-900", dot: "bg-red-600" },
  info: { box: "border-sky-200 bg-sky-50 text-sky-900", dot: "bg-sky-500" },
};

// Kaynak satırları Türkçe yazıldı; İngilizce sayfada kısaltmaları çevirir.
function refText(r: string, en: boolean) {
  if (!en) return r;
  return r
    .replace(/ ve ark\./g, " et al.")
    .replace("ESC kardiyo-onkoloji", "ESC cardio-oncology")
    .replace("ESC/EACTS kapak", "ESC/EACTS valvular")
    .replace("ESC kardiyomiyopati", "ESC cardiomyopathy")
    .replace("biküspit eşikleri", "bicuspid thresholds");
}

const norm = (s: string) => s.toLocaleLowerCase("tr").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ı/g, "i");

export function Calculators() {
  const lang = useLang();
  const en = lang === "en";
  const t = (x: T2) => (en ? x[1] : x[0]);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<CatId | "all">("all");
  const [sel, setSel] = useState<string>(CALCS[0].id);
  const [vals, setVals] = useState<Record<string, Vals>>({});
  const panel = useRef<HTMLDivElement>(null);

  // Adres çubuğundaki #id ile doğrudan bir hesaplayıcı açılabilir (paylaşım için).
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (id && CALCS.some((c) => c.id === id)) setSel(id);
  }, []);

  const list = useMemo(() => {
    const nq = norm(q.trim());
    return CALCS.filter((c) => (cat === "all" || c.cat === cat) && (!nq || norm(`${c.title[0]} ${c.title[1]}`).includes(nq)));
  }, [q, cat]);

  const groups = CATEGORIES.map((g) => ({ ...g, items: list.filter((c) => c.cat === g.id) })).filter((g) => g.items.length);
  const calc = CALCS.find((c) => c.id === sel) ?? CALCS[0];

  function choose(id: string) {
    setSel(id);
    history.replaceState(null, "", `#${id}`);
    if (window.innerWidth < 1024) setTimeout(() => panel.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 0);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
      <aside className="space-y-4 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto lg:pr-1">
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={en ? "Search calculators" : "Hesaplayıcı ara"}
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
        />
        <div className="flex flex-wrap gap-1.5">
          <Chip active={cat === "all"} onClick={() => setCat("all")}>{en ? "All" : "Tümü"}</Chip>
          {CATEGORIES.map((c) => (
            <Chip key={c.id} active={cat === c.id} onClick={() => setCat(c.id)}>{t(c.label)}</Chip>
          ))}
        </div>
        <nav className="space-y-4">
          {groups.map((g) => (
            <div key={g.id}>
              <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-emerald-700">{t(g.label)}</p>
              <ul className="space-y-0.5">
                {g.items.map((c) => (
                  <li key={c.id}>
                    <button
                      onClick={() => choose(c.id)}
                      className={`w-full rounded-lg px-3 py-1.5 text-left text-sm transition ${c.id === calc.id ? "bg-emerald-600 font-medium text-white" : "text-slate-700 hover:bg-emerald-50"}`}
                    >
                      {t(c.title)}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </aside>

      <div ref={panel} className="scroll-mt-24">
        <CalcPanel
          key={calc.id}
          calc={calc}
          en={en}
          values={vals[calc.id] ?? {}}
          onChange={(v) => setVals((s) => ({ ...s, [calc.id]: v }))}
        />
      </div>
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full border px-3 py-1 text-xs transition ${active ? "border-emerald-600 bg-emerald-600 text-white" : "border-slate-200 bg-white text-slate-600 hover:border-emerald-300"}`}
    >
      {children}
    </button>
  );
}

function CalcPanel({ calc, en, values, onChange }: { calc: Calc; en: boolean; values: Vals; onChange: (v: Vals) => void }) {
  const t = (x: T2) => (en ? x[1] : x[0]);
  const catLabel = CATEGORIES.find((c) => c.id === calc.cat)?.label;
  // Seçim alanlarında boş değer ilk seçenektir.
  const filled: Vals = { ...values };
  for (const fl of calc.fields) if (fl.options && !filled[fl.id]) filled[fl.id] = fl.options[0].v;
  const res = calc.compute?.(filled);
  const nf = (n: number, d = 1) =>
    new Intl.NumberFormat(en ? "en-GB" : "tr-TR", { minimumFractionDigits: d, maximumFractionDigits: d }).format(n);
  const outs = res?.outs ?? [];
  const anyInput = Object.values(values).some((v) => v && v.trim() !== "");

  return (
    <section className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-white to-emerald-50/60 p-5 sm:p-7">
      {catLabel && <p className="text-xs font-medium uppercase tracking-wide text-emerald-700">{t(catLabel)}</p>}
      <h2 className="mt-1 text-2xl font-semibold text-slate-900">{t(calc.title)}</h2>

      {calc.href ? (
        <div className="mt-5">
          <Link href={calc.href} className="inline-block rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-700">
            {en ? "Open tool →" : "Aracı aç →"}
          </Link>
        </div>
      ) : (
        <>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {calc.fields.map((fl) => (
              <label key={fl.id} className={`block ${fl.options && fl.options[0].label[0].length > 25 ? "sm:col-span-2" : ""}`}>
                <span className="mb-1 block text-sm text-slate-700">
                  {t(fl.label)}
                  {fl.optional && <span className="ml-1 text-xs text-slate-400">({en ? "optional" : "isteğe bağlı"})</span>}
                </span>
                {fl.options ? (
                  <select
                    value={filled[fl.id]}
                    onChange={(e) => onChange({ ...values, [fl.id]: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
                  >
                    {fl.options.map((o) => (
                      <option key={o.v} value={o.v}>{t(o.label)}</option>
                    ))}
                  </select>
                ) : (
                  <div className="flex items-center rounded-lg border border-slate-200 bg-white focus-within:border-emerald-400 focus-within:ring-2 focus-within:ring-emerald-100">
                    <input
                      type="text"
                      inputMode="decimal"
                      autoComplete="off"
                      value={values[fl.id] ?? ""}
                      onChange={(e) => onChange({ ...values, [fl.id]: e.target.value.replace(/[^0-9.,\-]/g, "") })}
                      className="w-full rounded-lg bg-transparent px-3 py-2 text-sm tabular-nums outline-none"
                    />
                    {fl.unit && <span className="shrink-0 pr-3 text-xs text-slate-400">{en ? fl.unit.replace("/dk", "/min") : fl.unit}</span>}
                  </div>
                )}
              </label>
            ))}
          </div>

          {(outs.some((o) => o.value !== undefined) || (res?.verdicts.length ?? 0) > 0) && (
            <div className="mt-6 space-y-4">
              {outs.some((o) => o.value !== undefined) && (
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {outs.filter((o) => o.value !== undefined).map((o) => (
                    <div key={o.label[0]} className="rounded-xl border border-slate-200 bg-white px-4 py-3">
                      <p className="text-xs text-slate-500">{t(o.label)}</p>
                      <p className="mt-0.5 text-2xl font-semibold tabular-nums text-slate-900">
                        {nf(o.value!, o.digits ?? 1)}
                        {o.unit && <span className="ml-1 text-sm font-normal text-slate-500">{en ? o.unit.replace("/dk", "/min") : o.unit}</span>}
                      </p>
                    </div>
                  ))}
                </div>
              )}
              {res!.verdicts.length > 0 && (
                <ul className="space-y-2">
                  {res!.verdicts.map((v, i) => (
                    <li key={i} className={`flex items-start gap-2.5 rounded-xl border px-4 py-2.5 text-sm ${LEVEL_STYLE[v.level].box}`}>
                      <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${LEVEL_STYLE[v.level].dot}`} aria-hidden />
                      <span>{t(v.text)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {anyInput && (
            <button onClick={() => onChange({})} className="mt-4 text-sm text-slate-500 hover:text-brand">
              {en ? "Clear" : "Temizle"}
            </button>
          )}
        </>
      )}

      {calc.note && <p className="mt-5 text-sm text-slate-600">{t(calc.note)}</p>}

      <div className="mt-6 grid gap-4 border-t border-emerald-100 pt-5 text-sm sm:grid-cols-2">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">{en ? "Formula" : "Formül"}</p>
          <ul className="space-y-1 font-mono text-[13px] text-slate-700">
            {calc.formula.map((fx, i) => (
              <li key={i}>{typeof fx === "string" ? fx : t(fx)}</li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">{en ? "Reference" : "Kaynak"}</p>
          <ul className="space-y-1 text-slate-600">
            {calc.refs.map((r) => (
              <li key={r}>{refText(r, en)}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

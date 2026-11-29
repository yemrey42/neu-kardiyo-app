"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteRecord, type SaveState } from "./actions";

export type RecordRow = { uid: string; code: string; visit: string; date: string; extra: string[] };

// "0", "0.0" gibi boş bırakılmış Streamlit değerlerini tire olarak göster; uzun ondalıkları kısalt.
function show(v: string) {
  const t = v.trim();
  if (!t || /^-?0(\.0+)?$/.test(t)) return "–";
  if (/^-?\d+\.\d{3,}$/.test(t)) return String(Number(Number(t).toFixed(2)));
  if (t === "True") return "Evet";
  if (t === "False") return "Hayır";
  return t;
}

const REFRESH_MS = 30_000;

// Tablodaki kayıtların listesi: arama, düzenle ve sil. Ad/iletişim gibi sütunlar gösterilmez.
export function RecordList({
  slug,
  rows,
  showVisit,
  editHref,
  cols,
}: {
  slug: string;
  rows: RecordRow[];
  showVisit: boolean;
  editHref: string;
  cols: string[];
}) {
  const router = useRouter();
  // Canlı liste: sayfa açıkken başkalarının girdiği kayıtlar da 30 sn'de bir yenilenir.
  useEffect(() => {
    const id = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, REFRESH_MS);
    return () => clearInterval(id);
  }, [router]);
  const [query, setQuery] = useState("");
  const [state, setState] = useState<SaveState>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const shown = useMemo(() => {
    const q = query.trim().toLocaleLowerCase("tr");
    const list = q
      ? rows.filter((r) => [r.code, r.visit, r.date, ...r.extra].some((v) => v.toLocaleLowerCase("tr").includes(q)))
      : rows;
    return list.slice(0, 200);
  }, [rows, query]);

  function remove(uid: string) {
    if (!window.confirm(`${uid} kaydı Google Sheets'ten kalıcı olarak silinecek. Emin misiniz?`)) return;
    setBusy(uid);
    startTransition(async () => {
      setState(await deleteRecord(slug, uid));
      setBusy(null);
    });
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-semibold">Kayıtlar <span className="text-sm font-normal text-slate-500">({rows.length})</span></h2>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Dosya no, eppendorf, hekim... ara"
          className="w-64 rounded border border-slate-300 px-3 py-1.5 text-sm"
        />
      </div>
      {state && <p className={`mt-2 text-sm ${state.ok ? "text-green-700" : "text-red-700"}`}>{state.message}</p>}
      <div className="mt-3 max-h-[28rem] overflow-auto">
        <table className="w-full text-left text-sm">
          <thead className="sticky top-0 bg-white text-xs uppercase text-slate-500">
            <tr>
              <th className="py-2 pr-3">Dosya no</th>
              {showVisit && <th className="py-2 pr-3">Ziyaret</th>}
              <th className="py-2 pr-3">Tarih</th>
              {cols.map((c) => <th key={c} className="whitespace-nowrap py-2 pr-3">{c}</th>)}
              <th className="py-2 pr-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {shown.map((r) => (
              <tr key={r.uid} className={busy === r.uid ? "opacity-50" : ""}>
                <td className="py-2 pr-3 font-medium">{r.code}</td>
                {showVisit && <td className="py-2 pr-3">{r.visit}</td>}
                <td className="whitespace-nowrap py-2 pr-3">{r.date}</td>
                {r.extra.map((v, i) => <td key={i} className="whitespace-nowrap py-2 pr-3">{show(v)}</td>)}
                <td className="whitespace-nowrap py-2 text-right">
                  <a href={`${editHref}?duzenle=${encodeURIComponent(r.uid)}#form`} className="font-medium text-brand hover:underline">Düzenle</a>
                  <button type="button" onClick={() => remove(r.uid)} disabled={!!busy} className="ml-4 text-red-700 hover:underline disabled:opacity-50">
                    Sil
                  </button>
                </td>
              </tr>
            ))}
            {shown.length === 0 && (
              <tr><td colSpan={cols.length + 4} className="py-4 text-slate-500">Kayıt yok.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

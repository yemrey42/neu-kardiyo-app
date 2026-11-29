"use client";

import { useActionState } from "react";
import { saveRecord, type SaveState } from "./actions";
import type { FieldSpec, FormSpec } from "@/lib/studyFormTypes";

const input = "mt-1 block w-full rounded border border-slate-300 px-3 py-1.5 text-sm";

function Field({ f, v }: { f: FieldSpec; v?: string }) {
  if (f.type === "checkbox") {
    return (
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name={f.key} defaultChecked={v?.toLowerCase() === "true"} className="h-4 w-4" /> {f.label}
      </label>
    );
  }
  const val = v ?? undefined;
  return (
    <label className="block text-sm">
      {f.label}
      {f.type === "number" && (
        <input name={f.key} type="number" inputMode="decimal" step={f.step ?? "any"} min={f.min} max={f.max} defaultValue={val} className={input} />
      )}
      {f.type === "text" && <input name={f.key} type="text" defaultValue={val} className={input} autoComplete="off" />}
      {f.type === "textarea" && <textarea name={f.key} rows={2} defaultValue={val} className={input} />}
      {f.type === "date" && <input name={f.key} type="date" defaultValue={val} className={input} />}
      {f.type === "select" && (
        <select name={f.key} className={input} defaultValue={val && f.options?.includes(val) ? val : f.options?.[0]}>
          {f.options?.map((o) => <option key={o}>{o}</option>)}
        </select>
      )}
      {f.type === "multiselect" && (
        <select name={f.key} multiple className={input} defaultValue={val ? val.split(", ") : []}>
          {f.options?.map((o) => <option key={o}>{o}</option>)}
        </select>
      )}
    </label>
  );
}

export function StudyForm({
  slug,
  spec,
  sections,
  initial,
  lockDate,
  cancelHref,
}: {
  slug: string;
  spec: FormSpec;
  sections: [string, FieldSpec[]][];
  /** Düzenlenen kaydın mevcut değerleri (sütun adı → değer). */
  initial?: { code: string; visit: string; date: string; uid: string; values: Record<string, string> };
  /** KayıtID tarih içeriyorsa düzenlemede tarih değiştirilemez. */
  lockDate?: boolean;
  cancelHref: string;
}) {
  const [state, action, pending] = useActionState<SaveState, FormData>(saveRecord.bind(null, slug), null);
  const today = new Date().toISOString().slice(0, 10);
  const editing = !!initial;
  const lockedCls = editing ? " bg-slate-100 text-slate-600" : "";

  return (
    <form action={action} className="space-y-6">
      {editing && <input type="hidden" name="__edit" value={initial.uid} />}
      <fieldset className={`grid gap-4 rounded-xl border p-5 sm:grid-cols-3 ${editing ? "border-amber-300 bg-amber-50/60" : "border-slate-200 bg-white"}`}>
        <legend className="px-1 font-semibold">{editing ? `Kaydı düzenle: ${initial.uid}` : "Yeni kayıt"}</legend>
        <label className="block text-sm">
          Dosya no
          <input name="__code" required readOnly={editing} defaultValue={initial?.code} className={input + lockedCls} autoComplete="off" />
        </label>
        {spec.visits.length > 0 && (
          editing ? (
            <label className="block text-sm">
              Ziyaret
              <input name="__visit" readOnly defaultValue={initial.visit} className={input + lockedCls} />
            </label>
          ) : (
            <label className="block text-sm">
              Ziyaret
              <select name="__visit" className={input}>
                {spec.visits.map((v) => <option key={v}>{v}</option>)}
              </select>
            </label>
          )
        )}
        <label className="block text-sm">
          Tarih
          <input name="__date" type="date" required readOnly={editing && lockDate}
            defaultValue={/^\d{4}-\d{2}-\d{2}$/.test(initial?.date ?? "") ? initial!.date : today}
            className={input + (editing && lockDate ? lockedCls : "")} />
        </label>
      </fieldset>

      {sections.map(([name, fields]) => (
        <fieldset key={name} className="rounded-xl border border-slate-200 bg-white p-5">
          <legend className="px-1 font-semibold">{name}</legend>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {fields.map((f) => <Field key={f.key} f={f} v={initial?.values[f.key]} />)}
          </div>
        </fieldset>
      ))}

      {spec.computed.length > 0 && (
        <p className="text-xs text-slate-500">Otomatik hesaplanır: {spec.computed.join(", ")}</p>
      )}

      <div className="sticky bottom-0 flex items-center gap-4 border-t border-slate-200 bg-slate-50 py-3">
        <button disabled={pending} className="rounded bg-brand px-5 py-2 text-white disabled:opacity-60">
          {pending ? "Kaydediliyor..." : editing ? "Değişiklikleri kaydet" : "Kaydet"}
        </button>
        {editing && <a href={cancelHref} className="text-sm text-slate-600 underline">Vazgeç</a>}
        {state && <p className={`text-sm ${state.ok ? "text-green-700" : "text-red-700"}`}>{state.message}</p>}
      </div>
      <p className="text-xs text-slate-500">
        Aynı kaydı tekrar kaydederseniz yeni satır açılmaz, mevcut satır güncellenir.
      </p>
    </form>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "@/lib/supabase";
import { POST_SECTIONS, PHOTO_BUCKET, photoUrl, type NewsPost, type PostImage, type PostKategori } from "@/lib/newsPostTypes";
import { refreshNews } from "./actions";
import { ImageShare } from "@/components/news/ImageShare";

type Pending = { file: File; preview: string };
type Draft = { id?: string; kategori: PostKategori; title: string; summary: string; body: string; images: PostImage[]; date: string; origAt?: string };

/** Türkiye saatine göre YYYY-MM-DD. */
const dayOf = (d: Date | string) => new Date(d).toLocaleDateString("en-CA", { timeZone: "Europe/Istanbul" });
const emptyDraft = (): Draft => ({ kategori: "haber", title: "", summary: "", body: "", images: [], date: dayOf(new Date()) });
const MAX_SIDE = 2000;
const label = (k: PostKategori) => POST_SECTIONS.find((s) => s.key === k)?.label ?? k;

/** Fotoğrafı tarayıcıda küçültür (en uzun kenar 2000 px, JPEG). */
async function shrink(file: File): Promise<{ blob: Blob; w: number; h: number }> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * scale);
  const h = Math.round(bmp.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, w, h);
  bmp.close();
  const blob = await new Promise<Blob>((ok, fail) => canvas.toBlob((b) => (b ? ok(b) : fail(new Error("Fotoğraf işlenemedi."))), "image/jpeg", 0.85));
  return { blob, w, h };
}

export function NewsAdmin({ initial }: { initial: NewsPost[] }) {
  const router = useRouter();
  const [posts, setPosts] = useState(initial);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [pending, setPending] = useState<Pending[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [removed, setRemoved] = useState<string[]>([]);

  const isNews = draft.kategori === "haber";
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft((d) => ({ ...d, [k]: v }));

  function reset() {
    pending.forEach((p) => URL.revokeObjectURL(p.preview));
    setDraft(emptyDraft());
    setPending([]);
    setRemoved([]);
  }

  function addFiles(list: FileList | null) {
    if (!list) return;
    const imgs = Array.from(list).filter((f) => f.type.startsWith("image/"));
    setPending((p) => [...p, ...imgs.map((file) => ({ file, preview: URL.createObjectURL(file) }))]);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.title.trim()) return setMsg({ ok: false, text: "Başlık gerekli." });
    if (!/^\d{4}-\d{2}-\d{2}$/.test(draft.date)) return setMsg({ ok: false, text: "Tarih seçin." });
    if (!draft.body.trim() && !draft.images.length && !pending.length)
      return setMsg({ ok: false, text: "Metin veya fotoğraf ekleyin." });
    const sb = getSupabaseBrowserClient();
    setMsg(null);
    try {
      const images = [...draft.images];
      for (let i = 0; i < pending.length; i++) {
        setBusy(`Fotoğraf yükleniyor (${i + 1}/${pending.length})…`);
        const { blob, w, h } = await shrink(pending[i].file);
        const path = `${new Date().getFullYear()}/${crypto.randomUUID()}.jpg`;
        const { error } = await sb.storage.from(PHOTO_BUCKET).upload(path, blob, { contentType: "image/jpeg" });
        if (error) throw new Error(`Fotoğraf yüklenemedi: ${error.message}`);
        images.push({ path, w, h });
      }
      setBusy("Kaydediliyor…");
      const row = {
        kategori: draft.kategori,
        title: draft.title.trim(),
        summary: isNews ? draft.summary.trim() : "",
        body: draft.body.trim(),
        images,
        // Tarih değişmediyse saatine dokunma; yeni veya değişen tarih Türkiye saatiyle öğlene yazılır.
        published_at:
          draft.origAt && dayOf(draft.origAt) === draft.date
            ? draft.origAt
            : draft.date === dayOf(new Date()) && !draft.origAt
              ? new Date().toISOString()
              : new Date(`${draft.date}T12:00:00+03:00`).toISOString(),
      };
      const res = draft.id
        ? await sb.from("haberler").update({ ...row, updated_at: new Date().toISOString() }).eq("id", draft.id).select().single()
        : await sb.from("haberler").insert(row).select().single();
      if (res.error) throw new Error(res.error.message);
      if (removed.length) await sb.storage.from(PHOTO_BUCKET).remove(removed);
      const saved = res.data as NewsPost;
      setPosts((ps) =>
        (draft.id ? ps.map((p) => (p.id === saved.id ? saved : p)) : [saved, ...ps]).sort((a, b) =>
          b.published_at.localeCompare(a.published_at),
        ),
      );
      await refreshNews();
      router.refresh();
      reset();
      setMsg({ ok: true, text: draft.id ? "Güncellendi." : "Yayınlandı." });
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : "Kaydedilemedi." });
    } finally {
      setBusy(null);
    }
  }

  async function remove(p: NewsPost) {
    if (!window.confirm(`"${p.title}" silinsin mi?`)) return;
    const sb = getSupabaseBrowserClient();
    setBusy("Siliniyor…");
    const { error } = await sb.from("haberler").delete().eq("id", p.id);
    if (!error && p.images.length) await sb.storage.from(PHOTO_BUCKET).remove(p.images.map((i) => i.path));
    setBusy(null);
    if (error) return setMsg({ ok: false, text: error.message });
    setPosts((ps) => ps.filter((x) => x.id !== p.id));
    if (draft.id === p.id) reset();
    await refreshNews();
    router.refresh();
    setMsg({ ok: true, text: "Silindi." });
  }

  function edit(p: NewsPost) {
    reset();
    setDraft({
      id: p.id,
      kategori: p.kategori,
      title: p.title,
      summary: p.summary,
      body: p.body,
      images: p.images,
      date: dayOf(p.published_at),
      origAt: p.published_at,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const input = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-200";

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <form onSubmit={save} className="space-y-4 rounded-2xl border border-amber-200 bg-gradient-to-br from-white to-amber-50 p-5">
        <div className="flex flex-wrap gap-2">
          {POST_SECTIONS.map((s) => (
            <button
              key={s.key}
              type="button"
              onClick={() => set("kategori", s.key)}
              className={`rounded-full px-3 py-1 text-sm ring-1 ${
                draft.kategori === s.key ? "bg-amber-500 text-white ring-amber-500" : "bg-white text-slate-700 ring-slate-300 hover:ring-amber-400"
              }`}
            >
              {s.key === "haber" ? "📰 Haber" : `📷 ${s.label}`}
            </button>
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_11rem]">
          <label className="block text-sm font-medium text-slate-700">
            Başlık
            <input className={`${input} mt-1`} value={draft.title} maxLength={200} onChange={(e) => set("title", e.target.value)} />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Tarih
            <input
              type="date"
              className={`${input} mt-1`}
              value={draft.date}
              max={dayOf(new Date())}
              onChange={(e) => set("date", e.target.value)}
            />
          </label>
        </div>
        {isNews && (
          <label className="block text-sm font-medium text-slate-700">
            Kısa özet
            <input className={`${input} mt-1`} value={draft.summary} maxLength={400} onChange={(e) => set("summary", e.target.value)} />
          </label>
        )}
        <label className="block text-sm font-medium text-slate-700">
          Metin
          <textarea className={`${input} mt-1 min-h-40`} value={draft.body} maxLength={10000} onChange={(e) => set("body", e.target.value)} />
        </label>

        <div>
          <p className="text-sm font-medium text-slate-700">Fotoğraflar</p>
          <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
            {draft.images.map((img) => (
              <div key={img.path} className="group relative aspect-square overflow-hidden rounded-lg bg-slate-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photoUrl(img.path)} alt="" className="h-full w-full object-cover" />
                <button
                  type="button"
                  onClick={() => {
                    set("images", draft.images.filter((x) => x.path !== img.path));
                    setRemoved((r) => [...r, img.path]);
                  }}
                  className="absolute right-1 top-1 rounded-full bg-black/60 px-2 text-sm text-white"
                  aria-label="Fotoğrafı kaldır"
                >
                  ×
                </button>
              </div>
            ))}
            {pending.map((p) => (
              <div key={p.preview} className="relative aspect-square overflow-hidden rounded-lg bg-slate-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.preview} alt="" className="h-full w-full object-cover" />
                <button
                  type="button"
                  onClick={() => {
                    URL.revokeObjectURL(p.preview);
                    setPending((list) => list.filter((x) => x !== p));
                  }}
                  className="absolute right-1 top-1 rounded-full bg-black/60 px-2 text-sm text-white"
                  aria-label="Fotoğrafı kaldır"
                >
                  ×
                </button>
              </div>
            ))}
            <label className="flex aspect-square cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-amber-300 text-3xl text-amber-500 hover:bg-amber-50">
              +
              <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
            </label>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button disabled={!!busy} className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-600 disabled:opacity-60">
            {draft.id ? "Güncelle" : "Yayınla"}
          </button>
          {draft.id && (
            <button type="button" onClick={reset} className="rounded-lg px-3 py-2 text-sm text-slate-600 ring-1 ring-slate-300">
              Vazgeç
            </button>
          )}
          {busy && <span className="text-sm text-slate-500">{busy}</span>}
          {msg && <span className={`text-sm ${msg.ok ? "text-emerald-700" : "text-rose-700"}`}>{msg.text}</span>}
        </div>
      </form>

      {posts.length > 0 && <section>
        <h2 className="text-lg font-semibold">Paylaşımlar</h2>
        <ul className="mt-3 divide-y divide-amber-100 overflow-hidden rounded-2xl border border-amber-200 bg-white">
          {posts.map((p) => (
            <li key={p.id} className="flex items-center gap-3 p-3">
              {p.images[0] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={photoUrl(p.images[0].path)} alt="" className="h-12 w-12 shrink-0 rounded-md object-cover" />
              ) : (
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-amber-50 text-xl">📰</span>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{p.title}</p>
                <p className="text-xs text-slate-500">
                  {label(p.kategori)} · {new Date(p.published_at).toLocaleDateString("tr-TR")}
                </p>
              </div>
              <ImageShare
                path={p.kategori === "haber" ? `/haberler/${p.id}` : `/haberler/haftalik-egitim-programi#${p.kategori}`}
                title={p.title}
                summary={p.summary || p.body.slice(0, 220)}
                date={new Date(p.published_at).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" })}
                image={p.images[0] ? photoUrl(p.images[0].path) : undefined}
              />
              <button onClick={() => edit(p)} className="text-xs font-semibold text-amber-700 hover:underline">Düzenle</button>
              <button onClick={() => remove(p)} className="text-xs font-semibold text-rose-700 hover:underline">Sil</button>
            </li>
          ))}
        </ul>
      </section>}
    </div>
  );
}

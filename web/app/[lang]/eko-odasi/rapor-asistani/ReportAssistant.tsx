"use client";

import { useRef, useState, type ReactNode } from "react";

type Kind = "TTE" | "TEE";
const MAX = 12000;

/** Ekran görüntüsünü küçültüp JPEG'e çevirir (en uzun kenar 1800 px); data URL döner. */
async function shrinkImage(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((ok, fail) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = () => fail(new Error("Görsel açılamadı."));
      i.src = url;
    });
    const scale = Math.min(1, 1800 / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.85);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function ReportAssistant({ ready }: { ready: boolean }) {
  const [kind, setKind] = useState<Kind>("TTE");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState("");
  const [removed, setRemoved] = useState(0);
  const [copied, setCopied] = useState(false);
  const [image, setImage] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const takeImage = async (file?: File | null) => {
    if (!file || !file.type.startsWith("image/")) return;
    setError("");
    try {
      setImage(await shrinkImage(file));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Görsel açılamadı.");
    }
  };
  const canRun = !!image || text.trim().length >= 30;

  const run = async () => {
    setBusy(true);
    setError("");
    setResult("");
    setCopied(false);
    try {
      const res = await fetch("/api/eko-rapor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, text, image }),
      });
      if (!res.ok || !res.body) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error || "Bir sorun oluştu.");
      }
      setRemoved(Number(res.headers.get("X-Removed-Identifiers") ?? 0));
      // Yanıt geldikçe ekrana yaz.
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let out = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        out += decoder.decode(value, { stream: true });
        setResult(out);
      }
      if (!out.trim()) throw new Error("Yapay zekâ servisinden boş yanıt geldi; tekrar deneyin.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Bir sorun oluştu.");
    } finally {
      setBusy(false);
    }
  };

  // Kopyalanan metin: yalnızca standart rapor ve sonuç (öneriler rapora girmez).
  const reportOnly = result.split(/^##\s*Öneriler/im)[0].trim();
  const copy = async () => {
    await navigator.clipboard.writeText(
      reportOnly
        .replace(/^##\s*Rapor\s*\n+/im, "")
        .replace(/^##\s*SONU[ÇC]\s*$/im, "SONUÇ:")
        .replace(/^##\s*/gm, "")
        .replace(/\*\*/g, "")
        .trim(),
    );
    setCopied(true);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          {(["TTE", "TEE"] as Kind[]).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setKind(k)}
              className={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${
                kind === k ? "border-brand bg-brand text-white" : "border-slate-300 bg-white text-slate-700 hover:border-brand"
              }`}
            >
              {k}
            </button>
          ))}
          <span className="ml-auto text-xs text-slate-400">
            {text.length.toLocaleString("tr")} / {MAX.toLocaleString("tr")}
          </span>
        </div>
        <div
          className={`relative rounded-2xl transition ${dragging ? "ring-2 ring-brand ring-offset-2" : ""}`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            takeImage(e.dataTransfer.files?.[0]);
          }}
        >
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value.slice(0, MAX))}
            onPaste={(e) => {
              const file = [...e.clipboardData.files].find((f) => f.type.startsWith("image/"));
              if (file) {
                e.preventDefault();
                takeImage(file);
              }
            }}
            rows={image ? 6 : 18}
            placeholder={
              image
                ? "İsterseniz ek not yazın (örn. ölçülmeyen değerler)…"
                : `${kind} rapor metnini yapıştırın ya da raporun ekran görüntüsünü buraya sürükleyin / yapıştırın (Ctrl+V)…`
            }
            className="w-full rounded-2xl border border-slate-300 bg-white p-4 font-mono text-sm leading-relaxed text-slate-800 outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              takeImage(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm hover:border-brand"
          >
            📷 Ekran görüntüsü yükle
          </button>
          {image && (
            <span className="flex items-center gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image} alt="Yüklenen rapor" className="h-14 w-auto rounded-md border border-slate-200" />
              <button type="button" onClick={() => setImage(null)} className="text-xs text-slate-500 hover:text-brand">
                Kaldır
              </button>
            </span>
          )}
        </div>
        <p className="text-xs text-slate-500">
          Hasta adı ve numarası göndermeyin; metinde kimlik no, telefon ve etiketli kimlik satırları otomatik silinir. Ekran görüntüsünde hasta bilgisi
          alanını kırparak yükleyin.
        </p>
        <button
          type="button"
          onClick={run}
          disabled={!ready || busy || !canRun}
          className="w-full rounded-xl bg-brand px-4 py-3 font-semibold text-white transition hover:bg-brand-dark disabled:opacity-40"
        >
          {busy ? "Hazırlanıyor…" : "Standart rapora çevir"}
        </button>
        {!ready && <p className="text-sm text-amber-700">Yapay zekâ servisi henüz bağlanmadı.</p>}
        {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      </section>

      <section className="min-h-[300px] rounded-2xl border border-slate-200 bg-white p-5">
        {busy && !result && <Skeleton />}
        {!busy && !result && <p className="text-sm text-slate-400">Standart rapor burada görünecek.</p>}
        {result && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={copy} disabled={busy} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm hover:border-brand">
                {copied ? "Kopyalandı ✓" : "Raporu kopyala"}
              </button>
              {removed > 0 && <span className="text-xs text-slate-500">{removed} kimlik bilgisi gönderilmeden silindi.</span>}
            </div>
            <Markdown text={result} />
            <p className="border-t border-slate-100 pt-3 text-xs text-slate-400">
              Yapay zekâ çıktısıdır; imzalanmadan önce hekim tarafından kontrol edilmelidir.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}

function Skeleton() {
  return (
    <div className="animate-pulse space-y-3">
      {[70, 90, 80, 60, 85, 50].map((w, i) => (
        <div key={i} className="h-3 rounded bg-slate-200" style={{ width: `${w}%` }} />
      ))}
    </div>
  );
}

/** Basit Markdown: ## başlık, - / 1. maddeler, **kalın**. "Öneriler" bölümü ayrı renkte. */
function Markdown({ text }: { text: string }) {
  const blocks: { title: string; lines: string[] }[] = [];
  for (const line of text.split("\n")) {
    const h = line.match(/^#{1,3}\s*(.+)$/);
    if (h) blocks.push({ title: h[1].trim(), lines: [] });
    else {
      if (!blocks.length) blocks.push({ title: "", lines: [] });
      blocks[blocks.length - 1].lines.push(line);
    }
  }
  return (
    <div className="space-y-5">
      {blocks.map((b, i) => {
        const advice = /öneri|düzelt/i.test(b.title);
        return (
          <div key={i} className={advice ? "rounded-xl border border-amber-200 bg-amber-50 p-4" : ""}>
            {b.title && <h3 className={`mb-2 font-semibold ${advice ? "text-amber-900" : "text-slate-900"}`}>{b.title}</h3>}
            <div className={`space-y-2 text-sm leading-relaxed ${advice ? "text-amber-950" : "text-slate-700"}`}>
              {b.lines
                .filter((l) => l.trim())
                .map((l, j) => {
                  const bullet = l.match(/^\s*(?:[-*•]|(\d+)[.)])\s+(.*)$/);
                  const indent = /^\s{2,}/.test(l);
                  return bullet ? (
                    <p key={j} className={`flex gap-2 ${indent ? "pl-5" : ""}`}>
                      <span className="shrink-0 text-slate-400">{bullet[1] ? `${bullet[1]}.` : "•"}</span>
                      <span>{inline(bullet[2])}</span>
                    </p>
                  ) : (
                    <p key={j}>{inline(l)}</p>
                  );
                })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function inline(s: string): ReactNode[] {
  return s.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? <b key={i}>{part.slice(2, -2)}</b> : <span key={i}>{part}</span>,
  );
}

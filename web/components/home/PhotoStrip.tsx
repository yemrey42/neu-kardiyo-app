import fs from "node:fs";
import path from "node:path";
import Image from "next/image";
import sharp from "sharp";

// Ana sayfanın altında yan yana kayan fotoğraflar.
// public/galeri klasörüne eklenen her .jpg/.jpeg/.png/.webp otomatik olarak şeride girer (dosya adına göre sıralı).
// Fotoğraflar kırpılmaz: hepsi aynı yükseklikte, genişlikleri kendi oranlarına göre gösterilir.
type Photo = { src: string; ratio: number };

async function galleryPhotos(): Promise<Photo[]> {
  const dir = path.join(process.cwd(), "public", "galeri");
  let files: string[] = [];
  try {
    files = fs
      .readdirSync(dir)
      .filter((f) => /\.(jpe?g|png|webp)$/i.test(f))
      .sort((a, b) => a.localeCompare(b, "tr", { numeric: true }));
  } catch {
    return [];
  }
  const out: Photo[] = [];
  for (const f of files) {
    try {
      const m = await sharp(path.join(dir, f)).metadata();
      if (m.width && m.height) out.push({ src: `/galeri/${encodeURIComponent(f)}`, ratio: m.width / m.height });
    } catch {
      /* okunamayan dosyayı atla */
    }
  }
  return out;
}

export async function PhotoStrip() {
  const photos = await galleryPhotos();
  if (photos.length < 2) return null;
  // Kesintisiz döngü için liste iki kez art arda konur; şerit kendi genişliğinin yarısı kadar kayar.
  const loop = [...photos, ...photos];
  return (
    <section aria-label="Kliniğimizden kareler" className="mx-[calc(50%-50vw)] overflow-hidden py-16">
      <div className="photo-strip flex w-max gap-4" style={{ animationDuration: `${photos.length * 7}s` }}>
        {loop.map((p, i) => (
          <div
            key={i}
            className="relative h-60 shrink-0 overflow-hidden rounded-2xl bg-slate-200 sm:h-72"
            style={{ aspectRatio: p.ratio }}
            aria-hidden={i >= photos.length}
          >
            <Image src={p.src} alt="" fill sizes="(min-width: 640px) 650px, 540px" className="object-cover" />
          </div>
        ))}
      </div>
    </section>
  );
}

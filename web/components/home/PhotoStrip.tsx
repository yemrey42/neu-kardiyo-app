import fs from "node:fs";
import path from "node:path";
import Image from "next/image";

// Ana sayfanın altında yan yana kayan fotoğraflar.
// public/galeri klasörüne eklenen her .jpg/.jpeg/.png/.webp otomatik olarak şeride girer (alfabetik sırayla).
function galleryPhotos(): string[] {
  try {
    return fs
      .readdirSync(path.join(process.cwd(), "public", "galeri"))
      .filter((f) => /\.(jpe?g|png|webp)$/i.test(f))
      .sort((a, b) => a.localeCompare(b, "tr", { numeric: true }))
      .map((f) => `/galeri/${encodeURIComponent(f)}`);
  } catch {
    return [];
  }
}

export function PhotoStrip() {
  const photos = galleryPhotos();
  if (photos.length < 2) return null;
  // Kesintisiz döngü için liste iki kez art arda konur; şerit kendi genişliğinin yarısı kadar kayar.
  const loop = [...photos, ...photos];
  return (
    <section aria-label="Kliniğimizden kareler" className="mx-[calc(50%-50vw)] overflow-hidden py-16">
      <div className="photo-strip flex w-max gap-4" style={{ animationDuration: `${photos.length * 6}s` }}>
        {loop.map((src, i) => (
          <div key={i} className="relative h-56 w-80 shrink-0 overflow-hidden rounded-2xl bg-slate-200 sm:h-64 sm:w-96" aria-hidden={i >= photos.length}>
            <Image src={src} alt="" fill sizes="384px" className="object-cover" />
          </div>
        ))}
      </div>
    </section>
  );
}

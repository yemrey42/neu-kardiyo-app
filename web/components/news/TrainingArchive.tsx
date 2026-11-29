import Image from "next/image";
import { trainingMedia } from "@/lib/trainingMedia";

// Haftalık eğitim toplantıları haberinin altında: sunumlar ve eğitimlerden anılar.
export async function TrainingArchive() {
  // Dosya listesi derleme sırasında okunur (sayfa statik). Sunumlar giriş ister; girişsiz açılırsa proxy giriş sayfasına yönlendirir.
  const { presentations, photos } = await trainingMedia();
  if (!presentations.length && !photos.length) return null;
  return (
    <div className="mt-10 space-y-10">
      {presentations.length > 0 && (
        <section>
          <span aria-hidden className="block h-1 w-10 rounded-full bg-amber-500" />
          <h2 className="mt-3 text-2xl font-bold tracking-tight">Eğitim sunumları</h2>
          <ul className="mt-4 divide-y divide-amber-200 overflow-hidden rounded-2xl border border-amber-200 bg-gradient-to-br from-white to-amber-100/80">
            {presentations.map((p) => (
              <li key={p.src} className="flex items-center justify-between gap-4 p-4">
                <span className="font-medium text-slate-900">{p.title}</span>
                <a href={p.src} target="_blank" rel="noopener" className="shrink-0 text-sm font-semibold text-brand hover:underline">
                  🔒 Aç ↗
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
      {photos.length > 0 && (
        <section>
          <span aria-hidden className="block h-1 w-10 rounded-full bg-amber-500" />
          <h2 className="mt-3 text-2xl font-bold tracking-tight">Eğitimlerden anılar</h2>
          <div className="mt-4 columns-1 gap-4 sm:columns-2 lg:columns-3">
            {photos.map((p) => (
              <a key={p.src} href={p.src} target="_blank" rel="noopener" className="mb-4 block break-inside-avoid overflow-hidden rounded-2xl bg-slate-100 shadow-sm">
                <Image
                  src={p.src}
                  alt={p.title}
                  width={900}
                  height={Math.round(900 / (p.ratio ?? 1.5))}
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="h-auto w-full transition duration-300 hover:scale-[1.02]"
                />
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

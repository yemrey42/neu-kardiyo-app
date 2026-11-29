import Image from "next/image";
import type { TrainingFile } from "@/lib/trainingMedia";

export function PhotoMasonry({ photos }: { photos: TrainingFile[] }) {
  return (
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
  );
}

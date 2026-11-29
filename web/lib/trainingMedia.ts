import "server-only";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

// Haftalık eğitim toplantıları: dosyalar repo içinde durur.
//  - public/egitim-arsivi/sunumlar: PDF / PowerPoint (yalnızca giriş yapan ekip açabilir; proxy.ts korur)
//  - public/egitim-arsivi/anilar:   fotoğraflar (herkese açık)
// Dosya adının başına tarih yazılırsa (2026-11-20 Kalp yetersizliği.pdf) en yenisi üstte görünür.
const ROOT = path.join(process.cwd(), "public", "egitim-arsivi");

export type TrainingFile = { src: string; title: string; ratio?: number };

const title = (name: string) => name.replace(/\.[a-z0-9]{2,5}$/i, "").replace(/_+/g, " ").trim();

function list(sub: string, re: RegExp) {
  try {
    return fs
      .readdirSync(path.join(ROOT, sub))
      .filter((f) => re.test(f))
      .sort((a, b) => b.localeCompare(a, "tr", { numeric: true }));
  } catch {
    return [];
  }
}

export async function trainingMedia(): Promise<{ presentations: TrainingFile[]; photos: TrainingFile[] }> {
  const presentations = list("sunumlar", /\.(pdf|pptx?)$/i).map((f) => ({
    src: `/egitim-arsivi/sunumlar/${encodeURIComponent(f)}`,
    title: title(f),
  }));
  return { presentations, photos: await folderPhotos("egitim-arsivi/anilar") };
}

/** public/<dir> altındaki fotoğraflar (adı tarihle başlarsa en yenisi önce). Derleme sırasında okunur. */
export async function folderPhotos(dir: string): Promise<TrainingFile[]> {
  const abs = path.join(process.cwd(), "public", dir);
  let files: string[] = [];
  try {
    files = fs.readdirSync(abs).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort((a, b) => b.localeCompare(a, "tr", { numeric: true }));
  } catch {
    return [];
  }
  const photos: TrainingFile[] = [];
  for (const f of files) {
    try {
      const m = await sharp(path.join(abs, f)).metadata();
      photos.push({ src: `/${dir}/${encodeURIComponent(f)}`, title: title(f), ratio: m.width && m.height ? m.width / m.height : undefined });
    } catch {
      /* okunamayan dosyayı atla */
    }
  }
  return photos;
}

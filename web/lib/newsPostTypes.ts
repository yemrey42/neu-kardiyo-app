import { SUPABASE_URL } from "./supabaseConfig";

// Haber Yönetimi paylaşım türleri (istemci ve sunucu ortak).
export type PostImage = { path: string; w?: number; h?: number };
export type PostKategori = "haber" | "anjiyo" | "servis" | "yogun-bakim" | "ekokardiyografi" | "aritmi" | "egitim";
export type NewsPost = {
  id: string;
  kategori: PostKategori;
  title: string;
  summary: string;
  body: string;
  images: PostImage[];
  published_at: string;
};

export const POST_SECTIONS: { key: PostKategori; label: string; labelEn: string }[] = [
  { key: "haber", label: "Haber", labelEn: "News" },
  { key: "anjiyo", label: "Anjiyo", labelEn: "Cath lab" },
  { key: "servis", label: "Servis", labelEn: "Ward" },
  { key: "yogun-bakim", label: "Koroner Yoğun Bakım", labelEn: "Coronary care unit" },
  { key: "ekokardiyografi", label: "Ekokardiyografi", labelEn: "Echocardiography" },
  { key: "aritmi", label: "Aritmi", labelEn: "Arrhythmia" },
  { key: "egitim", label: "Eğitimler", labelEn: "Training" },
];

export const PHOTO_BUCKET = "haber-foto";
export const photoUrl = (path: string) => `${SUPABASE_URL}/storage/v1/object/public/${PHOTO_BUCKET}/${path.split("/").map(encodeURIComponent).join("/")}`;

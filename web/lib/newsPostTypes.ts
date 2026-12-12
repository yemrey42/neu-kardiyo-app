import { SUPABASE_URL } from "./supabaseConfig";

// Haber Yönetimi paylaşım türleri (istemci ve sunucu ortak).
export type PostImage = { path: string; w?: number; h?: number };
export type PostKategori = "haber" | "anjiyo" | "servis" | "yogun-bakim" | "ekokardiyografi" | "egitim";
export type NewsPost = {
  id: string;
  kategori: PostKategori;
  title: string;
  summary: string;
  body: string;
  images: PostImage[];
  published_at: string;
};

export const POST_SECTIONS: { key: PostKategori; label: string }[] = [
  { key: "haber", label: "Haber" },
  { key: "anjiyo", label: "Anjiyo" },
  { key: "servis", label: "Servis" },
  { key: "yogun-bakim", label: "Koroner Yoğun Bakım" },
  { key: "ekokardiyografi", label: "Ekokardiyografi" },
  { key: "egitim", label: "Eğitimler" },
];

export const PHOTO_BUCKET = "haber-foto";
export const photoUrl = (path: string) => `${SUPABASE_URL}/storage/v1/object/public/${PHOTO_BUCKET}/${path.split("/").map(encodeURIComponent).join("/")}`;

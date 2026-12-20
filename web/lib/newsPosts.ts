import "server-only";
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from "./supabaseConfig";
import { visibleNews, type NewsItem } from "./content";
import { POST_SECTIONS, photoUrl, type NewsPost, type PostKategori } from "./newsPostTypes";

export { POST_SECTIONS, photoUrl };
export type { NewsPost, PostKategori };

// Haber Yönetimi'nden gelen paylaşımlar (Supabase "haberler" tablosu, herkes okur).
// Tablo henüz kurulmadıysa veya Supabase'e ulaşılamazsa boş liste döner; site eskisi gibi çalışır.
export const NEWS_TAG = "haberler";

/** "Kliniğimizden anılar" sayfası: haber listesinde değil, ayrı kutuda gösterilir. */
export const MEMORIES_SLUG = "anilar";

/** Anı bölümlerinin kendi adresi: /haberler/anjiyo, /haberler/servis … */
export const MEMORY_SECTIONS = POST_SECTIONS.filter((s) => s.key !== "haber");
export const memorySection = (slug: string) => MEMORY_SECTIONS.find((s) => s.key === slug);

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function query(params: string, fresh = false): Promise<NewsPost[]> {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/haberler?${params}`, {
      headers: { apikey: SUPABASE_PUBLISHABLE_KEY, Authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}` },
      ...(fresh ? { cache: "no-store" as const } : { next: { revalidate: 300, tags: [NEWS_TAG] } }),
    });
    if (!res.ok) return [];
    const rows = (await res.json()) as NewsPost[];
    return Array.isArray(rows) ? rows.map((r) => ({ ...r, images: Array.isArray(r.images) ? r.images : [] })) : [];
  } catch {
    return [];
  }
}

const COLS = "select=id,kategori,title,summary,body,images,published_at";

export function allPosts(fresh = false): Promise<NewsPost[]> {
  return query(`${COLS}&order=published_at.desc&limit=500`, fresh);
}

export async function postById(id: string): Promise<NewsPost | null> {
  if (!UUID.test(id)) return null;
  const rows = await query(`${COLS}&id=eq.${id}&limit=1`);
  return rows[0] ?? null;
}

/** Sitedeki sabit (gizli olmayan, anılar hariç) haberler + panelden gelen "haber" paylaşımları, en yenisi önce. */
export async function allNews(): Promise<(NewsItem & { cover?: string })[]> {
  const posts = (await allPosts()).filter((p) => p.kategori === "haber");
  const fromPanel = posts.map((p) => ({
    slug: p.id,
    title: p.title,
    date: p.published_at,
    summary: p.summary || p.body.slice(0, 180),
    body: p.body,
    cover: p.images[0] ? photoUrl(p.images[0].path) : undefined,
  }));
  return [...fromPanel, ...visibleNews.filter((n) => n.slug !== MEMORIES_SLUG)].sort((a, b) => b.date.localeCompare(a.date));
}

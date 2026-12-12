import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from "./supabaseConfig";

// Supabase yalnızca GİRİŞ (e-posta + şifre) için kullanılır; çalışma verisi Google Sheets'e gider.
export async function getSupabaseServerClient() {
  const url = SUPABASE_URL;
  const key = SUPABASE_PUBLISHABLE_KEY;
  const store = await cookies();
  return createServerClient(url, key, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Server Component içinden çağrıldığında çerez yazılamaz; oturum proxy.ts'de yenilenir.
        }
      },
    },
  });
}

export type SiteUser = { email: string; role: string | null };

/** Giriş yapmış kullanıcı ve rolü (Supabase app_metadata.role; yalnızca yönetici değiştirebilir). */
export async function currentUser(): Promise<SiteUser | null> {
  const supabase = await getSupabaseServerClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user?.email) return null;
  const role = data.user.app_metadata?.role;
  return { email: data.user.email, role: typeof role === "string" ? role : null };
}

/** Haber Yönetimi'ni kullanabilir mi ("editor" veya "admin"). */
export const canEditNews = (u: SiteUser | null) => u?.role === "editor" || u?.role === "admin";

/**
 * Ekip üyesinin e-postası; yoksa null. "editor" rolündeki hesaplar (yalnızca haber paylaşımı)
 * burada giriş yapmamış sayılır, böylece çalışmalar, Asistan/Eko Odası vb. onlara kapalı kalır.
 */
export async function currentUserEmail(): Promise<string | null> {
  const u = await currentUser();
  return u && u.role !== "editor" ? u.email : null;
}

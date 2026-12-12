import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from "@/lib/supabaseConfig";

// Supabase oturum çerezini her istekte yeniler (süresi dolan erişim jetonu için).
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const url = SUPABASE_URL;
  const key = SUPABASE_PUBLISHABLE_KEY;

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  const { data } = await supabase.auth.getUser();
  // "editor" rolü (yalnızca haber paylaşımı) ekip içeriğine erişemez.
  const team = !!data.user && data.user.app_metadata?.role !== "editor";
  // Ekokardiyografi Odası modüllerinin HTML dosyaları girişsiz doğrudan açılmasın.
  // Eğitim sunumları da yalnızca giriş yapan ekibe.
  if (!team && request.nextUrl.pathname.startsWith("/egitim-arsivi/sunumlar/")) {
    return NextResponse.redirect(new URL("/giris?next=/haberler/haftalik-egitim-programi", request.url));
  }
  if (!team && request.nextUrl.pathname.startsWith("/moduller/")) {
    return NextResponse.redirect(new URL("/eko-odasi", request.url));
  }
  return response;
}

export const config = { matcher: ["/calismalar/:path*", "/giris", "/asistan/:path*", "/eko-odasi/:path*", "/moduller/:path*", "/egitim-arsivi/sunumlar/:path*", "/api/soru-medya", "/api/eko-rapor", "/haberler/yonet"] };

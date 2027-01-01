import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { TOPIC_SLUGS } from "@/lib/topicSlugs";
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from "@/lib/supabaseConfig";

// Oturum gerektiren (veya oturum çerezini yenilemesi gereken) yollar.
const AUTH_PATHS = /^\/(calismalar|giris|asistan|eko-odasi|ekg|moduller|egitim-arsivi\/sunumlar|api\/soru-medya|api\/eko-rapor|api\/ekg-bankasi|api\/genetik-kmp|api\/artefakt-atlasi|api\/sag-kalp|haberler\/yonet)(\/|$)/;

// Dil yönlendirmesi: Türkçe sayfalar öneksiz (/literatur -> içeride /tr/literatur),
// İngilizce sayfalar /en altında. /tr/... adresleri öneksiz hâline yönlendirilir.
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/tr" || pathname.startsWith("/tr/")) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(3) || "/";
    return NextResponse.redirect(url, 308);
  }

  // Vaka videolarının adresi sekmede açılıp kaydedilemesin; yalnızca sayfadaki oynatıcı ister.
  if (pathname.startsWith("/vaka-video/")) {
    return request.headers.get("sec-fetch-dest") === "document"
      ? new NextResponse("Bu görüntü yalnızca site içinde görüntülenebilir.", { status: 403, headers: { "Content-Type": "text/plain; charset=utf-8" } })
      : NextResponse.next();
  }

  // KVKK metni yalnızca Türkçe.
  if (pathname === "/en/kvkk") return NextResponse.redirect(new URL("/kvkk", request.url));

  const isFile = /^\/(api|moduller|egitim-arsivi)\//.test(pathname);
  const isEn = pathname === "/en" || pathname.startsWith("/en/");
  const rest = isEn ? pathname.slice(3) || "/" : pathname;

  const makeResponse = () => {
    // /literatur?konu=x → önbelleğe alınabilen /literatur/konu/x (adres çubuğu değişmez).
    const konu = rest === "/literatur" ? request.nextUrl.searchParams.get("konu") : null;
    if (konu && TOPIC_SLUGS.includes(konu)) {
      const url = request.nextUrl.clone();
      url.pathname = `/${isEn ? "en" : "tr"}/literatur/konu/${konu}`;
      url.searchParams.delete("konu");
      return NextResponse.rewrite(url, { request });
    }
    if (isFile || isEn) return NextResponse.next({ request });
    const url = request.nextUrl.clone();
    url.pathname = `/tr${pathname === "/" ? "" : pathname}`;
    return NextResponse.rewrite(url, { request });
  };
  let response = makeResponse();

  if (!AUTH_PATHS.test(rest)) return response;

  // Supabase oturum çerezini yeniler (süresi dolan erişim jetonu için).
  const supabase = createServerClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = makeResponse();
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  const { data } = await supabase.auth.getUser();
  // "editor" rolü (yalnızca haber paylaşımı) ekip içeriğine erişemez.
  const team = !!data.user && data.user.app_metadata?.role !== "editor";
  // Ekokardiyografi Odası modüllerinin HTML dosyaları girişsiz doğrudan açılmasın.
  // Eğitim sunumları da yalnızca giriş yapan ekibe.
  if (!team && pathname.startsWith("/egitim-arsivi/sunumlar/")) {
    return NextResponse.redirect(new URL("/giris?next=/haberler/haftalik-egitim-programi", request.url));
  }
  if (!team && pathname.startsWith("/moduller/")) {
    return NextResponse.redirect(new URL("/eko-odasi", request.url));
  }
  return response;
}

export const config = {
  matcher: [
    // Tüm sayfalar (uzantılı statik dosyalar ve Next iç yolları hariç) + korumalı dosyalar.
    "/((?!_next/|_vercel/|api/|favicon\\.ico|.*\\.[a-zA-Z0-9]{2,5}$).*)",
    "/moduller/:path*",
    "/vaka-video/:path*",
    "/egitim-arsivi/sunumlar/:path*",
    "/api/soru-medya",
    "/api/eko-rapor",
    "/api/ekg-bankasi",
    "/api/genetik-kmp",
    "/api/artefakt-atlasi",
    "/api/sag-kalp",
  ],
};

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    qualities: [75, 90],
    // Haber Yönetimi'nden yüklenen fotoğraflar (Supabase Storage, herkese açık "haber-foto" deposu)
    remotePatterns: [{ protocol: "https", hostname: "oyupmosqmvlibykbsgzf.supabase.co", pathname: "/storage/v1/object/public/haber-foto/**" }],
  },
  // Vercel'in ücretsiz planında "Function Storage" 10 GB ile sınırlı ve her dağıtımın fonksiyon paketleri bu kotaya sayılıyor.
  // Fonksiyonların hiç okumadığı dosyalar pakete girmesin: public/ altında yalnızca klasör listesi okunan
  // galeri, egitim-arsivi ve kongre-kareleri kalır (bkz. PhotoStrip, lib/trainingMedia); sharp'ın Vercel'de
  // kullanılmayan musl ve wasm sürümleri de çıkarılır (Vercel linux-x64 glibc çalıştırır).
  outputFileTracingIncludes: {
    "/api/genetik-kmp": ["./gizli/genetik-kmp/*"],
    "/api/artefakt-atlasi": ["./gizli/artefakt-atlasi/*"],
    "/api/sag-kalp": ["./gizli/sag-kalp/*"],
  },
  outputFileTracingExcludes: {
    "/**": [
      "./public/araclar/**/*",
      "./public/ekip/**/*",
      "./public/moduller/**/*",
      "./public/simulasyon/**/*",
      "./public/vaka-video/**/*",
      "./node_modules/@img/sharp-libvips-linuxmusl-*/**/*",
      "./node_modules/@img/sharp-linuxmusl-*/**/*",
      "./node_modules/@img/sharp-wasm32/**/*",
    ],
    // Her girişli modülün fonksiyonuna yalnızca kendi dosyaları girsin.
    "/api/genetik-kmp": ["./gizli/artefakt-atlasi/**/*", "./gizli/sag-kalp/**/*"],
    "/api/artefakt-atlasi": ["./gizli/genetik-kmp/**/*", "./gizli/sag-kalp/**/*"],
    "/api/sag-kalp": ["./gizli/genetik-kmp/**/*", "./gizli/artefakt-atlasi/**/*"],
  },
  // Vaka videolarının adı içeriğinden (md5) gelir, değişince adresi de değişir: tarayıcıda uzun süre kalabilir.
  async headers() {
    return [{ source: "/vaka-video/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=2592000, immutable" }, { key: "X-Robots-Tag", value: "noindex" }] }];
  },
  // Soru bankası "Asistanlar İçin" bölümüne taşındı; eski bağlantılar çalışmaya devam etsin.
  async redirects() {
    return [
      // Metin tabanlı artefakt eğitimi kaldırıldı (2026-12-26, yerine Artefakt Atlası); modülde raporlama kaldı.
      { source: "/eko-odasi/eko-raporlama-artefakt", destination: "/eko-odasi/eko-raporlama", permanent: false },
      { source: "/en/eko-odasi/eko-raporlama-artefakt", destination: "/en/eko-odasi/eko-raporlama", permanent: false },
      { source: "/eko-odasi/hesaplama", destination: "/eko-odasi/3b-kalp", permanent: false },
      { source: "/en/eko-odasi/hesaplama", destination: "/en/eko-odasi/3b-kalp", permanent: false },
      // Kliniğimizden anılar sayfasının adresi sadeleşti (2026-12-20).
      { source: "/haberler/haftalik-egitim-programi", destination: "/haberler/anilar", permanent: true },
      { source: "/en/haberler/haftalik-egitim-programi", destination: "/en/haberler/anilar", permanent: true },
      { source: "/soru-bankasi", destination: "/asistan/soru-bankasi", permanent: true },
      // Ekokardiyografi Odası üst menüye taşındı.
      { source: "/asistan/eko-odasi/:path*", destination: "/eko-odasi/:path*", permanent: true },
      { source: "/asistan/goruntuleme/:path*", destination: "/eko-odasi/:path*", permanent: true },
      // Eğitim → Kateter Odası (2026-12-13); diyastolik fonksiyon modülü Eko Odası'na taşındı.
      { source: "/egitim/diyastolik-fonksiyon", destination: "/eko-odasi/diyastolik-fonksiyon", permanent: true },
      { source: "/en/egitim/diyastolik-fonksiyon", destination: "/en/eko-odasi/diyastolik-fonksiyon", permanent: true },
      { source: "/egitim/:path*", destination: "/kateter-odasi/:path*", permanent: true },
      { source: "/en/egitim/:path*", destination: "/en/kateter-odasi/:path*", permanent: true },
    ];
  },
};

export default nextConfig;

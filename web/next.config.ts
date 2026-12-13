import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: { qualities: [75, 90] },
  // Soru bankası "Asistanlar İçin" bölümüne taşındı; eski bağlantılar çalışmaya devam etsin.
  async redirects() {
    return [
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

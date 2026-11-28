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
    ];
  },
};

export default nextConfig;

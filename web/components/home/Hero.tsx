"use client";

import { useEffect, useRef, useState } from "react";
import Link from "@/components/LocalLink";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { tx } from "@/lib/i18n";
import { useLang } from "@/lib/useLang";

// Kliniğimiz sayfasının girişi: tanıtım videosu (dünya → Türkiye → Meram Tıp Fakültesi → klinik ekibimiz).
// Video bir kez oynar ve ekip karesinde durur; başlık ve düğmeler ondan sonra belirir.
// Video kırpılmadan tam genişlikte gösterilir (kendi yazıları kesilmesin).
// Hareket azaltma tercihi olanlarda video oynamaz, doğrudan son kare (ekip) gösterilir.
export function Hero() {
  const lang = useLang();
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const [ended, setEnded] = useState(false);
  useEffect(() => {
    if (reduce) setEnded(true);
  }, [reduce]);
  // Sayfa aşağı kaydırıldıkça fotoğraf ve başlık soluklaşır (eski ana sayfadaki gibi).
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const photoOpacity = useTransform(scrollYProgress, [0, 0.85], [1, reduce ? 1 : 0]);
  const photoScale = useTransform(scrollYProgress, [0, 1], [1, reduce ? 1 : 1.08]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.5], [1, reduce ? 1 : 0]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -120]);

  return (
    <section ref={ref} className="relative -mt-10 overflow-hidden mx-[calc(50%-50vw)] bg-slate-950 text-white">
      <motion.div style={{ opacity: photoOpacity, scale: photoScale }} className="relative aspect-[1600/708] w-full overflow-hidden">
        {reduce ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src="/ekip/tanitim-son.jpg" alt={tx(lang, "NEÜ Kardiyoloji Kliniği ekibi", "NEU Cardiology Clinic team")} className="h-full w-full object-cover" />
        ) : (
          <video
            src="/ekip/tanitim.mp4"
            poster="/ekip/tanitim-ilk.jpg"
            autoPlay
            muted
            playsInline
            preload="auto"
            onEnded={() => setEnded(true)}
            aria-label={tx(lang, "NEÜ Kardiyoloji Kliniği tanıtım videosu", "NEU Cardiology Clinic introduction video")}
            className="h-full w-full object-cover"
          />
        )}
        {/* Video bitince başlığın okunması için üstte ve altta hafif karartma */}
        <div className={`pointer-events-none absolute inset-0 hidden bg-[linear-gradient(to_bottom,rgba(2,6,23,0.72)_0%,rgba(2,6,23,0.25)_32%,transparent_55%,rgba(2,6,23,0.35)_100%)] transition-opacity duration-1000 md:block ${ended ? "opacity-100" : "opacity-0"}`} />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-slate-950 to-transparent md:hidden" />
      </motion.div>

      <motion.div style={{ opacity: textOpacity, y: textY }} className="relative z-10 px-6 pb-12 pt-6 text-center md:absolute md:inset-x-0 md:top-[7%] md:p-0 md:[text-shadow:0_2px_14px_rgba(0,0,0,0.6)]">
        <div className={`transition-opacity duration-1000 ${ended ? "" : "md:pointer-events-none md:opacity-0"}`}>
        <p className="text-xs font-medium uppercase tracking-[0.3em] text-red-200 sm:text-sm">{tx(lang, "Necmettin Erbakan Üniversitesi", "Necmettin Erbakan University")}</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-6xl">{tx(lang, "Kardiyoloji Kliniği", "Cardiology Clinic")}</h1>
        <p className="mx-auto mt-4 max-w-xl text-base text-slate-200 sm:text-lg">
          {tx(lang, "Klinik haberleri, güncel literatür, eğitim ve araştırma tek bir yerde.", "Clinic news, current literature, education and research in one place.")}
        </p>
        </div>
      </motion.div>

      {/* Düğmeler: telefonda başlığın altında, masaüstünde fotoğrafın altındaki boş zeminde (yüzlerin üstüne gelmesin) */}
      <motion.div style={{ opacity: textOpacity }} className="relative z-10 -mt-6 px-6 pb-12 md:absolute md:inset-x-0 md:bottom-[5%] md:m-0 md:p-0">
        <div className={`flex justify-center gap-3 transition-opacity duration-1000 ${ended ? "" : "md:pointer-events-none md:opacity-0"}`}>
          <Link href="/literatur" className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 hover:bg-red-50">
            {tx(lang, "Güncel literatür", "Current literature")}
          </Link>
          <Link href="/kateter-odasi" className="rounded-full border border-white/50 bg-black/20 px-5 py-2.5 text-sm font-semibold backdrop-blur-sm hover:bg-white/10">
            {tx(lang, "Kateter Odası", "Cath Lab")}
          </Link>
        </div>
      </motion.div>
    </section>
  );
}

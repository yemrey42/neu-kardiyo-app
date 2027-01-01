"use client";

import { useEffect, useState } from "react";

/** Medya adresine parametre ekler (adreste her zaman ?id= veya ?f= vardır). */
export const mediaUrl = (src: string, key: "kapak" | "p", value = "1") => `${src}&${key}=${value}`;

/** Dosya sitenin kendi medya adresinden mi geliyor (tabloda dış bağlantı da yazılabiliyor)? */
export const isOwnMedia = (src: string) => src.startsWith("/api/soru-medya?");

/**
 * Vaka videosunu parçalar hâlinde indirip oynatıcıya tek dosya olarak verir.
 * <video src> doğrudan verilirse tarayıcı Range isteği atar, CDN bunu önbelleğe almaz ve her izlenme sunucu kotasından düşer.
 */
export function useCaseVideo(src: string | null) {
  const [state, setState] = useState<{ url?: string; percent: number; failed: boolean }>({ percent: 0, failed: false });

  useEffect(() => {
    if (!src) return;
    if (!isOwnMedia(src)) return setState({ url: src, percent: 100, failed: false });
    const ctrl = new AbortController();
    let url = "";
    setState({ percent: 0, failed: false });
    const get = async (p: number) => {
      const res = await fetch(mediaUrl(src, "p", String(p)), { signal: ctrl.signal });
      if (!res.ok) throw new Error(`medya ${res.status}`);
      return { res, body: await res.blob() };
    };
    (async () => {
      const first = await get(0);
      const count = Number(first.res.headers.get("x-parca-sayisi")) || 1;
      const parts: Blob[] = [first.body];
      let done = 1;
      let next = 1;
      const progress = () => setState({ percent: Math.round((done / count) * 100), failed: false });
      progress();
      const worker = async () => {
        while (next < count) {
          const p = next++;
          parts[p] = (await get(p)).body;
          done++;
          progress();
        }
      };
      await Promise.all([worker(), worker(), worker()]);
      if (ctrl.signal.aborted) return;
      url = URL.createObjectURL(new Blob(parts, { type: first.body.type }));
      setState({ url, percent: 100, failed: false });
    })().catch(() => {
      if (!ctrl.signal.aborted) setState({ percent: 0, failed: true });
      ctrl.abort();
    });
    return () => {
      ctrl.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, [src]);

  return state;
}

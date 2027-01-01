// Menüdeki "Literatür" bağlantısı, özet kartı ve kalp balonu bu adlarla haberleşir.
export const OPEN_EVENT = "yil-ozeti-ac";
export const OPEN_FLAG = "yil-ozeti-ac"; // sayfa geçişinden sonra açılsın
export const SEEN_FLAG = "yil-ozeti-goruldu"; // bu oturumda bir kez kendiliğinden açıldı
export const CARD_ID = "yil-ozeti-kart"; // balon kapanınca bu kutuya uçar

// Gizli sekmede/engelli depolamada hata vermesin.
export const store = {
  get(k: string) {
    try { return sessionStorage.getItem(k); } catch { return null; }
  },
  set(k: string) {
    try { sessionStorage.setItem(k, "1"); } catch {}
  },
  del(k: string) {
    try { sessionStorage.removeItem(k); } catch {}
  },
};

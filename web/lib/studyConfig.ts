// Her çalışmanın verisi, Streamlit uygulamasının kullandığı mevcut Google Sheets sekmesine,
// eski kayıtların altına aynı sütun düzeniyle yazılır (emre, 2026-11-29).
//  - idCol: dosya numarası sütununun o sekmedeki adı ("Dosya Numarası" ya da "Dosya No").
//  - uniqueCol: aynı satırı bulup güncellemek için kullanılan sütun (Streamlit ile aynı).
//  - visitCodes / idWithDate: KayıtID biçimi Streamlit'teki ile aynı olsun diye.
export type StudySheetConfig = {
  tab: string;
  idCol: string;
  uniqueCol: string;
  visitCodes?: Record<string, string>;
  idWithDate?: boolean;
};

const TWO_VISITS = { "1. Başlangıç": "BASLANGIC", "2. Kontrol": "KONTROL" };

export const studySheetConfig: Record<string, StudySheetConfig> = {
  "h-type-ht": { tab: "h-type HT", idCol: "Dosya Numarası", uniqueCol: "Dosya Numarası" },
  // Streamlit: KayıtID = <dosya>_<ziyaret> (tarihsiz)
  "av-blok-pacing": { tab: "PacingStudy", idCol: "Dosya Numarası", uniqueCol: "KayıtID", visitCodes: TWO_VISITS },
  "afmr-tee-gls": { tab: "AFMR_TEE_LVGLS", idCol: "Dosya No", uniqueCol: "KayıtID", visitCodes: TWO_VISITS, idWithDate: true },
  "kv-ablasyon-tee-gls": { tab: "TEE-GLS-AF", idCol: "Dosya No", uniqueCol: "KayıtID", visitCodes: TWO_VISITS, idWithDate: true },
  "pbmv-rv-pa": {
    tab: "MİTRAL DARLIK",
    idCol: "Dosya No",
    uniqueCol: "KayıtID",
    idWithDate: true,
    visitCodes: {
      "1. PBMV Öncesi": "PRE",
      "2. PBMV Sonrası Erken (24-72 saat)": "POST_24_72H",
      "3. Kontrol": "KONTROL",
    },
  },
};

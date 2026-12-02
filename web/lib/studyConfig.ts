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
  /** Veri girişi sayfasındaki canlı listede gösterilecek sütunlar (sütun adı, başlık). */
  listCols: [string, string][];
};

const TWO_VISITS = { "1. Başlangıç": "BASLANGIC", "2. Kontrol": "KONTROL" };

export const studySheetConfig: Record<string, StudySheetConfig> = {
  // Yeni çalışma (2026-12-02): kendi sekmesi, hasta başına tek kayıt.
  "ivig-eko": {
    tab: "IVIG-EKO",
    idCol: "Dosya No",
    uniqueCol: "Dosya No",
    listCols: [["Hekim", "Hekim"], ["Çalışma Grubu", "Grup"], ["LVEF (%)", "LVEF"], ["LV GLS (%)", "LV GLS"], ["LA Reservoir Strain (%)", "LA strain"], ["LAVI (mL/m2)", "LAVI"]],
  },
  "h-type-ht": {
    tab: "h-type HT",
    idCol: "Dosya Numarası",
    uniqueCol: "Dosya Numarası",
    listCols: [["Eppendorf Numarası", "Eppendorf"], ["Hekim", "Hekim"], ["Homosistein", "Homosistein"], ["GLS", "GLS"], ["LA Strain", "LA strain"], ["LVEF", "LVEF"]],
  },
  // Streamlit: KayıtID = <dosya>_<ziyaret> (tarihsiz)
  "av-blok-pacing": {
    tab: "PacingStudy",
    idCol: "Dosya Numarası",
    uniqueCol: "KayıtID",
    visitCodes: TWO_VISITS,
    listCols: [["Hekim", "Hekim"], ["Pacing Tipi", "Pacing"], ["RV FWLS (%)", "RV FWLS"], ["LV-GLS (%)", "LV-GLS"], ["LA-GLS (%)", "LA-GLS"], ["NT-proBNP", "NT-proBNP"]],
  },
  "afmr-tee-gls": {
    tab: "AFMR_TEE_LVGLS",
    idCol: "Dosya No",
    uniqueCol: "KayıtID",
    visitCodes: TWO_VISITS,
    idWithDate: true,
    listCols: [["Hekim", "Hekim"], ["MR (TEE) Derece", "MR (TEE)"], ["EROA (mm2)", "EROA"], ["TEE LVGLS", "TEE LVGLS"], ["TTE LVGLS", "TTE LVGLS"], ["TTE LVEF", "TTE LVEF"]],
  },
  "kv-ablasyon-tee-gls": {
    tab: "TEE-GLS-AF",
    idCol: "Dosya No",
    uniqueCol: "KayıtID",
    visitCodes: TWO_VISITS,
    idWithDate: true,
    listCols: [["Hekim", "Hekim"], ["İşlem", "İşlem"], ["TEE LVGLS", "TEE LVGLS"], ["TTE LVGLS", "TTE LVGLS"], ["TTE LVEF", "TTE LVEF"], ["Endpoint başarılı", "Endpoint"]],
  },
  "pbmv-rv-pa": {
    tab: "MİTRAL DARLIK",
    idCol: "Dosya No",
    uniqueCol: "KayıtID",
    idWithDate: true,
    listCols: [["Hekim", "Hekim"], ["MVA planimetri (cm2)", "MVA plan."], ["Mean MG (mmHg)", "Mean MG"], ["RV FWLS (%)", "RV FWLS"], ["LV GLS (%)", "LV GLS"], ["LA strain (%)", "LA strain"]],
    visitCodes: {
      "1. PBMV Öncesi": "PRE",
      "2. PBMV Sonrası Erken (24-72 saat)": "POST_24_72H",
      "3. Kontrol": "KONTROL",
    },
  },
};

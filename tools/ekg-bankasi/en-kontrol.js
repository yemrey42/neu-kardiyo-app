// Örnek EKG bankasının İngilizcesi eksiksiz mi? (web/lib/ekgBankasiEn.json)
//   node tools/ekg-bankasi/en-kontrol.js
// Banka uret.js ile yeniden üretildikten sonra çalıştırın; eksik metinleri JSON'a ekleyin.
const path = require("path"), L = path.join(__dirname, "../../web/lib/");
const banka = require(L + "ekgBankasi.json"), en = require(L + "ekgBankasiEn.json");
const eksik = new Set(), ara = (tablo, s) => { if (!en[tablo][s]) eksik.add(`${tablo}: ${s}`); };
// İki dilde aynı yazılan işaret etiketleri
const AYNI = /^(AF|Delta|LBBB|NSVT|Osborn|P ≠ QRS|Q \+ T ↓|QS|RBBB \+ ST ↑|S|ST [↑↓]( PR ↓)?|SVT|Strain|T ↓|qR|rS|rSR′|rSr′)$/;
for (const x of banka) {
  ara("metin", x.metin);
  ara("aciklama", x.aciklama);
  for (const s of [x.konu, x.tani, ...x.sec]) ara("terim", s);
  for (const m of Object.values(x.mark)) if (!AYNI.test(m.t)) ara("terim", m.t);
  if (new Set(x.sec.map((s) => en.terim[s])).size < x.sec.length) eksik.add(`şıklar İngilizcede aynı: ${x.no}`);
}
if (eksik.size) { console.error([...eksik].join("\n")); process.exit(1); }
console.log(`${banka.length} EKG'nin İngilizcesi tamam.`);

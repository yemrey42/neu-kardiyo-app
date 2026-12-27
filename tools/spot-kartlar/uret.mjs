// Spot kartların (Asistan Odası, herkese açık) TR ve EN sayfalarını üretir. Bkz. README.md
// Kullanım: node tools/spot-kartlar/uret.mjs NEU-Spot-Kartlar.html
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, "../../web/public/araclar/spot-kartlar");
const src = readFileSync(process.argv[2], "utf8");
const en = JSON.parse(readFileSync(join(here, "en.json"), "utf8"));

let html = src;
const swap = (from, to) => {
  if (html.split(from).length !== 2) throw new Error(`Tam bir kez bulunmalı: ${from}`);
  html = html.replace(from, () => to);
};

// Tahta 264×204 tasarlandı; çerçeve ne kadar büyükse o oranda büyür (site 1,5 kat gösterir).
swap("main{width:min(264px,100%);height:min(204px,100%);", "main{width:264px;height:204px;transform:scale(var(--k,1));");
swap("ratio=Math.max(2,Math.min(window.devicePixelRatio||1,3));", "ratio=Math.max(2,Math.min((window.devicePixelRatio||1)*1.5,4));");
swap("<body>", `<body>
<script>
const fit=()=>document.documentElement.style.setProperty('--k',Math.min(innerWidth/264,innerHeight/204)||1);
fit();addEventListener('resize',fit);
</script>`);
const tr = html;

// Kartlar: kaynakta her kart tek satır, [kimlik, soru, cevap, kaynaklar]
const seen = new Set();
html = html.replace(/^ {2}(\["[a-z]{3}\d+",.*\])(,?)$/gm, (_, row, comma) => {
  const [id, , , refs] = JSON.parse(row);
  if (!en.cards[id]) throw new Error(`İngilizcesi yok: ${id}`);
  seen.add(id);
  return `  ${JSON.stringify([id, ...en.cards[id], refs])}${comma}`;
});
const extra = Object.keys(en.cards).filter((id) => !seen.has(id));
if (extra.length) throw new Error(`Kaynakta olmayan kartlar: ${extra}`);

const topics = html.match(/const topics = (\{[\s\S]*?\n\});/)[1];
const missing = Object.keys(JSON.parse(topics)).filter((k) => !en.topics[k]);
if (missing.length) throw new Error(`İngilizcesi olmayan konular: ${missing}`);
swap(topics, JSON.stringify(en.topics, null, 2));

swap('<html lang="tr">', '<html lang="en">');
swap("NEÜ Kardiyoloji Asistan Odası için karışık spot sorular. Tahtaya dokunarak cevapları gör ve sonraki soruya geç.", "Mixed quick-fire questions for the NEÜ Cardiology Residents' Room. Tap the board to see the answer and move to the next question.");
swap("<title>Spot Kartlar · NEÜ Kardiyoloji</title>", "<title>Spot Cards · NEÜ Cardiology</title>");
swap('aria-label="Kardiyoloji spot kartları"', 'aria-label="Cardiology spot cards"');
swap('type="button" aria-label="Cevabı göster"', 'type="button" aria-label="Show answer"');
swap("showingAnswer?'Cevap':topic", "showingAnswer?'Answer':topic");
swap("showingAnswer?'Sonraki soruya geç':'Cevabı göster'", "showingAnswer?'Next question':'Show answer'");
// Satır bölme kuralları: birimler ve bağlaçlar
swap("mL\\/atım", "mL\\/beat");
swap("L\\/dk|ms", "L\\/min|ms");
swap("(?:sol|sağ) (?:kalp|ventrikül|atriyum)", "(?:left|right) (?:heart|ventric|atri)");
swap("(?:medial|lateral) e′\\S*|\\(TY Vmax\\)²", "(?:medial|lateral) e′\\S*|\\(TR Vmax\\)²");
swap("(ve|veya|ile|de|ya|≈", "(and|or|with|of|the|a|an|in|to|≈");
swap("(WU|mmHg|m\\/s|L\\/dk)", "(WU|mmHg|m\\/s|L\\/min)");

mkdirSync(out, { recursive: true });
writeFileSync(join(out, "index.html"), tr);
writeFileSync(join(out, "en.html"), html);
console.log(`${seen.size} kart yazıldı: ${out}`);

/* eslint-disable */
// Çizimler ve ikonlar tasarım dosyasından birebir alındı.
export type Room = "echo" | "cath" | "ekg";

const icons: Record<string, string> = {
 echo:'<path d="M12 3 2 17q10 8 20 0L12 3Z M7 11q5 3 10 0M4.5 14.5q7.5 5 15 0M12 3v14" />',
 cath:'<path d="M2 21h3c6 0 12-5 12-10V8a4 4 0 0 0-8 0v2a2.5 2.5 0 0 0 5 0V9M17 6l4-4M16 3l4 4M4 17l3 5"/>',
 full:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5M4 15v5h5"/>', shrink:'<path d="M3 8h5V3m8 0v5h5m0 8h-5v5M3 16h5v5"/>',
 cube:'<path d="M12 2 2.8 7v10L12 22l9.2-5V7L12 2ZM3 7l9 5 9-5m-9 5v10M7.4 4.5l9.1 5.1"/>',
 play:'<circle cx="12" cy="12" r="9.6"/><path d="M10 8.6v6.8l5.6-3.4Z" stroke-width="1.1" fill="currentColor"/>',
 pulse:'<path d="M1 12h5l3-8 5 16 3-8h6"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.7"/><rect x="14" y="3" width="7" height="7" rx="1.7"/><rect x="3" y="14" width="7" height="7" rx="1.7"/><rect x="14" y="14" width="7" height="7" rx="1.7"/>',
 book:'<path d="M12 6Q6 3 2 5v14q5-2 10 1 5-3 10-1V5q-4-2-10 1v14"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 1 1 8 0v3M12 15v2"/>',
 globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4.2" ry="9"/><path d="M3 12h18"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.25"/>'
};
const icon = (name: string, n = 22) =>`<svg width="${n}" height="${n}" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">${icons[name]}</svg>`;
function badgeArt(id: string, col: string) {
 const glow=`url(#gl-${id})`,face=`url(#fc-${id})`;
 const line = (d: string, s = 'currentColor', w = 1.7) =>`<path d="${d}" stroke="${s}" stroke-width="${w}"/>`;
 const box = (x: number, y: number, w: number, h: number, r: number, fill = face) =>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
 const dot = (x: number, y: number, r = 2) =>`<circle cx="${x}" cy="${y}" r="${r}" fill="#ffffff" stroke="none"/>`;
 const organ=`<path d="M29 30C27 18 40 16 43 23C51 15 62 24 55 34L43 45Z" fill="${face}"/>`;
 const pulse=line('M21 32H34l3-6 5 13 5-17 4 10h12','#e6faff',2);
 const diagrams: Record<string, string> = {
 calc:`<g transform="rotate(-9 45 32)">${box(23,6,44,57,8,glow)}${box(20,3,44,57,8)}${box(25,9,34,12,3,"#0e2942")}${line('M31 16h5l3-4 3 6 3-3h8','#b5ffff',1.4)}${[0,1,2,3,4,5,6,7,8].map((i) =>box(26+i%3*12,27+Math.floor(i/3)*10,7,5,1.6,i==8?'white':glow)).join('')}</g>`,
 diastole:`${box(5,10,79,45,7)}<g opacity=".3" stroke-width=".7"><path d="M6 22h76M6 34h76M6 46h76M21 10v45M34 10v45M47 10v45M60 10v45M73 10v45"/></g><path d="M10 45h8Q23 44 26 16Q30 38 40 45h5Q52 43 56 29Q61 43 67 45h11" fill="${glow}" stroke-width="2"/>${line('M10 45h68M26 17h11M56 29h10','#d3faff',1)}${dot(26,16)}${dot(56,29)}`,
 cases:`<g transform="rotate(-6 40 32)"><path d="M8 48V15Q8 9 13 9h21l8 7h31q5 0 5 6v25Z" fill="${face}"/>${box(16,19,56,28,5,"#181b36")}<path fill="${face}" d="M6 29q0-4 4-4h67q4 0 4 4l-4 23q-1 5-6 5H16q-5 0-6-5Z"/>${line('M20 41h13l4-7 5 15 5-19 4 11h13','#ffe4f5',2.2)}</g>`,
 report:`${box(20,6,47,55,6,glow)}${box(16,3,47,55,6)}${box(24,11,14,12,2,glow)}${line('M31 14v6m-3-3h6M43 14h12m-12 6h9M24 31h30m-30 7h18m-18 7h13','#fff8df',1.7)}<path d="M47 52l4-10 22-22q5-3 8 4L58 48Z" fill="${glow}"/>${line('M71 23l6 5M47 52l6-3-3-3','#fff8e7')}`,
 teach:`<g transform="rotate(-5 40 31)">${box(8,6,71,46,7,face)}<path d="M42 11L17 38Q41 54 68 38Z" fill="${glow}"/><path d="M42 17L28 37Q42 43 57 37Z" fill="#101f32"/><path d="M36 33q6-14 8 3l3-9 4 8" stroke="#ebffff"/>${line('M34 53v5m18-5v5M23 59h40','currentColor',2)}</g>`,
 gene:`<g transform="rotate(-8 45 32)">${line('M9 43.7V20.3M18 51.9V12.1M27 47.0V17.0M45 17.4V46.6M54 12.1V51.9M63 19.9V44.1M81 49.0V15.0','#d9ecff',1.6)}${line('M6 25.1L9 20.3L12 16.3L15 13.5L18 12.1L21 12.3L24 14.0L27 17.0L30 21.2L33 26.3L36 31.8L39 37.2L42 42.3L45 46.6L48 49.8L51 51.6L54 51.9L57 50.7L60 48.0L63 44.1L66 39.3L69 33.9L72 28.4L75 23.1L78 18.6L81 15.0L84 12.8',glow,5)}${line('M6 38.9L9 43.7L12 47.7L15 50.5L18 51.9L21 51.7L24 50.0L27 47.0L30 42.8L33 37.7L36 32.2L39 26.8L42 21.7L45 17.4L48 14.2L51 12.4L54 12.1L57 13.3L60 16.0L63 19.9L66 24.7L69 30.1L72 35.6L75 40.9L78 45.4L81 49.0L84 51.2',glow,5)}${line('M6 38.9L9 43.7L12 47.7L15 50.5L18 51.9L21 51.7L24 50.0L27 47.0L30 42.8L33 37.7L36 32.2L39 26.8L42 21.7L45 17.4L48 14.2L51 12.4L54 12.1L57 13.3L60 16.0L63 19.9L66 24.7L69 30.1L72 35.6L75 40.9L78 45.4L81 49.0L84 51.2','#f1f8ff',1.5)}${dot(24,50.0,2.6)}${dot(66,39.3,2.6)}</g>`,
 atlas:`<path d="M44 5L12 50Q44 68 76 50Z" fill="${face}"/><path d="M41 9.5L47 9.5" stroke="#fff3e2" stroke-width="4"/>${line('M34 24q10 5 20 0','#fff3e2',3.6)}${line('M30 34q14 6 28 0',glow,3.4)}<path d="M26 43q18 7.5 36 0" stroke="${glow}" stroke-width="3" opacity=".62"/><path d="M22 51q22 8 44 0" stroke="${glow}" stroke-width="2.6" opacity=".34"/>${line('M72 18v-7m0 0l-3 3m3-3l3 3M72 24v7m0 0l-3-3m3 3l3-3','#fff3e2',1.5)}`,
 rightheart:`<path d="M52 7C25 1 7 17 8 35C9 52 28 62 50 57C38 45 38 20 52 7Z" fill="${glow}"/><path d="M52 7C25 1 7 17 8 35C9 52 28 62 50 57" stroke="#f7ffe4" stroke-width="1.6"/><circle cx="59" cy="32" r="25" fill="${face}"/><circle cx="59" cy="32" r="14.5" fill="#141d2d"/>${line('M15 35h6l3-7 4 13 3-6h5','#14202c',2.2)}${line('M59 24v16M51 32h16','#f7ffe4',1.4)}`,
 septal:`<ellipse cx="44" cy="32" rx="24" ry="29" transform="rotate(25 44 32)" fill="${face}"/><ellipse cx="44" cy="32" rx="16" ry="21" transform="rotate(25 44 32)" fill="#14182d"/>${line('M3 57Q19 59 28 42Q36 28 48 30L80 19',glow,5)}${line('M3 56Q19 58 28 41Q36 27 48 29L80 18','#ffe6cb',1.6)}${dot(49,29,3.3)}`,
 hemo:`${box(5,5,79,50,7)}${line('M10 44h66M10 23h66M10 35h66','#647eaa',.7)}${line('M10 42q6 0 9-19t10 6l2-3 5 16h4q6 0 9-19t10 6l2-3 5 16h12','#b4edff',2)}${line('M29 59h32','currentColor',3)}${dot(20,17)}${dot(50,17)}`,
 ecg12:`${box(4,6,82,52,6)}<g opacity=".28" stroke-width=".7"><path d="M5 19h80M5 32h80M5 45h80M17 7v50M30 7v50M43 7v50M56 7v50M69 7v50"/></g>${line('M8 25h10l3-3 3 3h3l2-13 3 19 2-6h5q4-7 8 0h8l3-3 3 3h3l2-13 3 19 2-6h8','#e9fff2',1.9)}${line('M8 48h12l3-3 3 3h4l2-9 2 12 2-3h8q4-6 8 0h12l3-3 3 3h10','currentColor',1.5)}`,
 podium:`${box(33,20,24,38,3,glow)}${box(9,33,24,25,3)}${box(57,39,24,19,3)}${line('M45 5l2.7 5.4 6 .9-4.3 4.2 1 5.9-5.4-2.8','#fff3dc',1.8)}${line('M45 5l-2.7 5.4-6 .9 4.3 4.2-1 5.9 5.4-2.8','#fff3dc',1.8)}${line('M42 33l3-2v12M18 42q3-4 5 0t-5 7h6M66 45h5l-3 3q4 0 3 3t-5 1','#fff8e7',1.7)}`,
 quiz:`${box(8,5,40,40,6)}${[[13,10],[33,10],[13,30]].map(([x,y])=>`<rect x="${x}" y="${y}" width="10" height="10" rx="2" fill="#0e2433"/><rect x="${x+3}" y="${y+3}" width="4" height="4" fill="white" stroke="none"/>`).join('')}${line('M34 31v4m5-4h4m-9 9h3m6-3v4','#fff',2.2)}${box(56,14,26,46,6,glow)}${box(60,20,18,30,2,'#0e2433')}${line('M62 36h4l2-6 3 11 2-5h3','#fff',1.7)}`,
 coronary:`<g transform="translate(-23 -17) scale(1.55)">${organ}${line('M44 23l-3 8 6 10m-5-8-6 2m6-7 9 3M42 31l-8-4','#eee6ff',1.1)}</g>`
 };
 return `<svg class="artwork" viewBox="0 0 90 65" width="90" height="65" fill="none" stroke="${col}" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><defs><linearGradient id="gl-${id}" x2=".45" y2="1"><stop stop-color="white"/><stop offset=".3" stop-color="${col}"/><stop offset="1" stop-color="${col}" stop-opacity=".18"/></linearGradient><linearGradient id="fc-${id}" x2="1" y2="1"><stop stop-color="${col}" stop-opacity=".42"/><stop offset="1" stop-color="${col}" stop-opacity=".035"/></linearGradient></defs>${diagrams[id]}</svg>`
}
function artwork(room: Room, src: string) {
 const ticks = Array.from({ length: 120 }, (_, i) =>`<path d="M350 36v${i%10===0?12:i%5===0?7:3.3}" transform="rotate(${i*3} 350 270)" opacity="${i%10===0?.78:.38}"/>`).join('');
 const sky = Array.from({ length: 110 }, (_, i) =>`<i style="left:${(i*57.15)%100}%;top:${(i*43.21+i*i*1.559)%100}%;width:${i%4===0?2.3:1.4}px;aspect-ratio:1;animation-delay:-${i%11*.53}s"></i>`).join('');
 const wave=room!=='cath'?'M0 82H108q10-16 23 0h27l9 18 12-85 15 118 10-51h23q22-37 45 0h490q10-16 23 0h23l9 15 12-76 15 110 12-49h21q24-37 47 0h96':
 'M0 100Q46 116 60 95C83 15 102 3 120 41L132 59l6-10q17 40 65 46l26 3c23-1 30-88 75-66l29 17 95 28H730C762 88 770 3 801 30l21 30 7-10q12 36 72 45h120';
 return `<div class="art" aria-hidden="true"><div class="sky">${sky}</div><svg class="radar" viewBox="0 0 700 540" fill="none" stroke="currentColor">
  <g stroke-width=".8"><circle cx="350" cy="270" r="235" opacity=".18"/><circle cx="350" cy="270" r="194" opacity=".12"/>
  <ellipse cx="350" cy="270" rx="326" ry="161" transform="rotate(-28 350 270)" opacity=".19" stroke-dasharray="3 5"/>
  <circle cx="350" cy="270" r="257" opacity=".23" stroke-dasharray="153 365 345 108 162 410" transform="rotate(-70 350 270)"/>
  <g class="rotor">${ticks}<circle cx="350" cy="36" r="3" fill="currentColor"/><circle cx="350" cy="36" r="8" opacity=".43"/></g></g>
  <path d="M51 175h13m-6.5-6v12m533 189h13m-6.5-6v12M217 480h11m-5.5-6v12" stroke-width="1.1" opacity=".65"/>
  </svg><svg class="trace" viewBox="0 0 1020 154" preserveAspectRatio="none" stroke="currentColor" fill="none">
  <path d="${wave}" stroke-width="1.3" opacity=".53" /><path class="sweep" d="${wave}" pathLength="1330" stroke-width="2.2" opacity=".94"/></svg>
 ${room==='echo'?echoHologram(src):room==='ekg'?ekgHologram(src):`<img class="hologram" draggable="false" alt="" src="${src}">`}</div>`;
}
// Eko Odası: probun ultrason demeti apeks ile baz arasında gidip gelir. Kalp görseli demetsiz, demet SVG ile çizilir.
const BEAM = 'M1265 38L368 684L414 722L460 754L506 781L555 805L601 823L647 838L696 848L742 854L788 857L837 855L883 848L929 838L978 821Z';
function echoHologram(src: string) {
 return `<svg class="hologram" viewBox="0 0 1536 1024" preserveAspectRatio="xMidYMid meet"><defs>
  <radialGradient id="eko-demet" gradientUnits="userSpaceOnUse" cx="1265" cy="38" r="1150"><stop stop-color="rgb(60,200,225)"/><stop offset=".12" stop-color="rgb(20,112,130)"/><stop offset=".6" stop-color="rgb(2,72,86)"/><stop offset="1" stop-color="rgb(0,58,70)"/></radialGradient>
  <filter id="eko-parilti" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="7"/></filter></defs>
  <image href="${src}" width="1536" height="1024"/>
  <g class="beam"><path d="${BEAM}" fill="url(#eko-demet)"/><path d="${BEAM}" fill="none" stroke-linejoin="round" stroke="rgb(70,215,240)" stroke-width="16" opacity=".35" filter="url(#eko-parilti)"/><path d="${BEAM}" fill="none" stroke-linejoin="round" stroke="rgb(150,240,255)" stroke-width="2.4" opacity=".75"/></g></svg>`;
}

// EKG Odası: SA noddan çıkan uyarı atriyumlardan AV noda, His demetine, dal bloklarına ve Purkinje liflerine ilerler.
const CONDUCTION: [stage: string, d: string][] = [
 ['a', 'M545 292C585 330 640 400 692 466'],
 ['a', 'M545 292C548 360 590 430 692 470'],
 ['a', 'M545 292C540 380 520 480 470 560'],
 ['a', 'M545 292C640 300 760 320 950 392'],
 ['v', 'M692 468C712 488 728 506 748 526C760 540 772 556 784 572'],
 ['v', 'M784 572C770 640 748 720 718 800C700 845 660 860 600 832'],
 ['v', 'M784 572C826 620 868 690 900 780C920 850 935 920 940 975'],
 ['v', 'M830 625C890 610 960 620 1030 680'],
 ['v', 'M870 700C930 740 990 790 1050 830'],
 ['p', 'M940 975C990 940 1040 890 1066 830C1082 760 1080 690 1068 620'],
 ['p', 'M940 975C880 950 800 910 720 875C640 840 540 760 480 650'],
 ['p', 'M1030 680C1060 640 1072 600 1070 560'],
 ['p', 'M600 832C540 790 500 720 470 640'],
];
function ekgHologram(src: string) {
 const paths = (cls: string) => CONDUCTION.map(([st, d]) => `<path class="${cls} il-${st}" d="${d}" pathLength="100"/>`).join('');
 return `<svg class="hologram" viewBox="0 0 1536 1024" preserveAspectRatio="xMidYMid meet"><defs>
  <filter id="ekg-parilti" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter>
  <radialGradient id="ekg-nod"><stop stop-color="#fffbe0"/><stop offset=".35" stop-color="rgb(150,255,190)" stop-opacity=".75"/><stop offset="1" stop-color="rgb(60,220,140)" stop-opacity="0"/></radialGradient><radialGradient id="ekg-dalga"><stop stop-color="rgb(120,255,170)" stop-opacity=".55"/><stop offset="1" stop-color="rgb(60,220,140)" stop-opacity="0"/></radialGradient></defs>
  <image class="kalp" href="${src}" width="1536" height="1024"/>
  <g class="iletim" fill="none" stroke-linecap="round">
   <g class="yol" stroke="rgb(150,255,195)" stroke-width="3" opacity=".3">${paths('')}</g>
   <g stroke="rgb(120,255,170)" stroke-width="26" filter="url(#ekg-parilti)">${paths('isik')}</g>
   <g stroke="#f7ffe6" stroke-width="6.5">${paths('isik')}</g>
   <ellipse class="dalga dalga-a" cx="560" cy="400" rx="190" ry="170" fill="url(#ekg-dalga)"/><ellipse class="dalga dalga-v" cx="860" cy="730" rx="300" ry="250" fill="url(#ekg-dalga)"/><circle class="nod nod-sa" cx="545" cy="292" r="46" fill="url(#ekg-nod)"/><circle class="nod nod-av" cx="692" cy="468" r="40" fill="url(#ekg-nod)"/>
  </g></svg>`;
}

type Tile = [id: string, title: string, sub: string, color: string, href?: string, locked?: boolean];

const ART: Record<Room, string> = { echo: "/odalar/eko-kalp-temiz.webp", cath: "/odalar/kateter-kalp.webp", ekg: "/odalar/eko-kalp-temiz.webp" };

// Eko Odası / Kateter Odası giriş sayfası (emre'nin 2026-12-19 tasarımı, NEU-Eko-Kateter-Odalari.html).
// Tek dosyalık tasarımdaki lobi aynen alındı; araçlar dosyanın içinde değil sitedeki sayfalarında açılır.
// Metinler sabit ve bizim yazdığımız içerik olduğu için HTML olarak üretilir.
export function roomLobbyHtml(room: Room, lang: "tr" | "en", signedIn: boolean): string {
  const t = (tr: string, en: string) => (lang === "tr" ? tr : en);
  const url = (p: string) => (lang === "en" ? "/en" : "") + p;
  const echo = room === "echo";
  const ekg = room === "ekg";
  const roomName = ekg ? t("EKG Odası", "ECG Room") : echo ? t("Eko Odası", "Echo Room") : t("Kateter Odası", "Cath Lab");
  const list: Tile[] = ekg
    ? [
        ["ecg12", t("Simülasyon", "Simulation"), t("36 hasta ve kaba yaklaşım", "36 patients and approach"), "#6ff0a4", "/ekg/simulasyon"],
        ["cases", t("Örnek EKG'ler", "Practice ECGs"), t("500 EKG, stajyer şifresiyle", "500 ECGs, class password"), "#ff9aa5", "/ekg/okuma", true],
        ["quiz", t("Vizite katıl", "Join the rounds"), t("Karekodu okut, kodu gir", "Scan the code, enter the PIN"), "#7cc7ff", "/ekg/katil"],
        ["podium", t("Vizit aç", "Host the rounds"), t("Öğretim üyeleri için", "For teaching staff"), "#ffc680", "/ekg/yarisma"],
      ]
    : echo
    ? [
        ["diastole", t("Diyastolik fonksiyon", "Diastolic function"), t("Dolum basıncı ve evre", "Filling pressure and grade"), "#ae94ff", "/eko-odasi/diyastolik-fonksiyon"],
        ["cases", t("Klinikten vakalar", "Clinical cases"), t("Eko görüntüleri ve videolar", "Images and videos"), "#ff83a4", "/asistan/vakalar"],
        ["report", t("Rapor asistanı", "Report assistant"), t("TTE/TEE raporunu yapay zekâya at, düzeltme önerileri al", "Give your TTE/TEE report to AI, get suggested corrections"), "#ffc680", "/eko-odasi/rapor-asistani", true],
        ["teach", t("Raporlama eğitimi", "Reporting training"), t("Standart eko raporu", "The standard echo report"), "#60e9c5", "/eko-odasi/eko-raporlama", true],
        ["gene", t("Genetik kardiyomiyopatiler", "Genetic cardiomyopathies"), t("Görüntü atlası ve SCD riski", "Image atlas and SCD risk"), "#7cb8ff", "/eko-odasi/genetik-kmp", true],
        ["atlas", t("Artefakt atlası", "Artefact atlas"), t("Görüntülerle kılavuz özetleri", "Guideline summaries with images"), "#ffb36b", "/eko-odasi/artefakt-atlasi", true],
        ["rightheart", t("Sağ kalp ve PH", "Right heart and PH"), t("Görüntülerle kılavuz özetleri", "Guideline summaries with images"), "#bfe86b", "/eko-odasi/sag-kalp", true],
      ]
    : [
        ["septal", t("Transseptal ponksiyon", "Transseptal puncture"), t("Eş zamanlı floroskopi ve TEE", "Simultaneous fluoroscopy and TEE"), "#ff9a77", "/kateter-odasi/transseptal-ponksiyon"],
        ["hemo", t("Hemodinami hesaplayıcısı", "Haemodynamics calculator"), t("Debi, dirençler ve şantlar", "Output, resistance and shunts"), "#70d4fc", "/kateter-odasi/hemodinami"],
        ["coronary", t("Koroner anjiyografi", "Coronary angiography"), t("Eğitim ve simülasyon", "Training and simulation"), "#b59cf8"],
      ];
  const tile = ([id, title, sub, color, href, locked]: Tile) => {
    if (!href) {
      return `<button type="button" class="tile" style="--tone:${color}" disabled><span class="badge soon">${t("Yakında", "Coming soon")}</span>${badgeArt(id, color)}<span><span class="title">${title}</span><small>${sub}</small></span></button>`;
    }
    const lock = locked && !signedIn;
    const badge = lock ? `<span class="badge" title="${t("Giriş yaparak kullanılır", "Sign in to use")}">${icon("lock", 17)}</span>` : "";
    // Klinikten vakalar öne çıksın diye arka planında kliniğin kendi 3B TEE aort kapak görüntüsü var (emre).
    const photo = echo && id === "cases";
    return `<a class="tile${photo ? " photo" : ""}" style="--tone:${color}" href="${url(href)}">${photo ? `<img class="tile-photo" src="/odalar/aort-kapak-3b.webp" alt="" aria-hidden="true"/>` : ""}${badge}${badgeArt(id, color)}<span><span class="title">${title}</span><small>${sub}</small></span></a>`;
  };
  const heading = ekg ? t("Ritmi <span>çöz.</span>", "Read the <span>rhythm.</span>") : echo ? t("Kalbi <span>keşfet.</span>", "Explore the <span>heart.</span>") : t("Basıncı <span>izle.</span>", "Trace the <span>pressure.</span>");
  const sub = ekg
    ? t("Sedyedeki hastaya bak, 12 derivasyonlu EKG'yi oku, ilk hamleni seç. STEMI'den hiperkalemiye acilde karşına çıkacak tablolar.", "Look at the patient, read the 12-lead ECG and choose your first move. The emergencies you will meet, from STEMI to hyperkalaemia.")
    : echo
    ? t("Atan kalbi üç boyutlu incele. Kapaklara ve şantlara yakından bak, ölçüm rehberine ve hesaplamalara geç.", "Explore a beating heart in 3D. Inspect the valves and shunts, then open measurement guides and calculators.")
    : t("Kateteri kalp boşluklarında ilerlet. Basınç dalgalarının her konumda nasıl değiştiğini EKG ile birlikte izle.", "Advance the catheter through the heart. Follow the pressure waveform alongside the ECG at each position.");
  const launch = ekg
    ? [url("/ekg/simulasyon"), "pulse", t("Hastalara başla", "Start with a patient"), url("/ekg/katil"), "grid", t("Vizite katıl", "Join the rounds")]
    : echo
    ? [url("/eko-odasi/3b-kalp"), "cube", t("3B kalbi aç", "Open 3D heart"), url("/eko-odasi/3b-kalp?tur"), "play", t("Anatomi turu", "Anatomy tour")]
    : [url("/kateter-odasi/kateterizasyon"), "cath", t("Kateteri ilerlet", "Move catheter"), url("/kateter-odasi/kateterizasyon"), "pulse", t("Basınç dalgaları", "Waveforms")];
  return `<div class="neu-room-main"><div class="scene"><div class="copy">
 <div class="eyebrow"><svg viewBox="0 0 56 25" fill="none" aria-hidden="true"><path d="M0 13h12l3-5 4 10 6-16 5 21 5-10h6l4-4 4 4h7" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"/></svg><span>${roomName.toLocaleUpperCase(lang)}</span>${ekg ? `<span class="audience"><span class="scan"><span>${t("Tıp fakültesi öğrencileri için", "For medical students")}</span></span></span>` : ""}</div>
 <h1>${heading}</h1><p class="lede">${sub}</p>
 <div class="act"><a class="bigbtn" href="${launch[0]}">${icon(launch[1], 23)}${launch[2]}</a><a class="secondary" href="${launch[3]}">${icon(launch[4], 22)}${launch[5]}</a></div></div>${artwork(room, ART[room])}</div>
 <section class="shelf"><h2 class="shelf-title">${ekg ? t("Çalış ve yarış", "Practise and compete") : echo ? t("Araçlar ve eğitim", "Tools and learning") : t("Simülasyon ve hesaplamalar", "Simulation and calculations")}</h2>
 <div class="tiles" style="--columns:${list.length}">${list.map(tile).join("")}</div></section></div>
 <footer class="foot">${icon("info", 16)}${t("Sağlık profesyonellerinin eğitimi içindir.", "For healthcare professional education.")}</footer>`;
}

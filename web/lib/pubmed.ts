import "server-only";

// PubMed E-utilities (ücretsiz). Sonuçlar Next.js veri önbelleğinde 24 saat tutulur;
// böylece site PubMed'e günde yaklaşık bir kez gider.
// İsteğe bağlı: NCBI_API_KEY (ncbi.nlm.nih.gov hesabından, saniyede 10 istek hakkı verir).

const BASE = process.env.PUBMED_BASE_URL ?? "https://eutils.ncbi.nlm.nih.gov/entrez/eutils";
// PubMed yanıtları 3 saat önbellekte kalır (gün içinde yeni eklenen makaleler de görünsün).
const REVALIDATE = 60 * 60 * 3;

export type Article = {
  pmid: string;
  title: string;
  journal: string;
  date: string;
  authors: string;
  doi?: string;
  url: string;
};

export const JOURNALS = [
  "N Engl J Med",
  "Lancet",
  "JAMA",
  "Circulation",
  "Eur Heart J",
  "J Am Coll Cardiol",
  "JACC Heart Fail",
  "JACC Cardiovasc Interv",
  "JACC Clin Electrophysiol",
  "JACC Cardiovasc Imaging",
  "Eur J Heart Fail",
  "Europace",
  "Heart Rhythm",
  "EuroIntervention",
  "Eur Heart J Cardiovasc Imaging",
  "J Am Soc Echocardiogr",
  "Anatol J Cardiol",
];

// Genel tıp dergilerinden yalnızca kardiyovasküler konulu makaleler alınır
// (sedef, onkoloji vb. yayınlar akışa düşmesin). MeSH yalnızca ana konu ([majr]) olarak sayılır:
// [mh] yan etki olarak geçen "Bradycardia" gibi terimlerle meme kanseri çalışmasını da alıyordu.
const GENERAL_JOURNALS = ["N Engl J Med", "Lancet", "JAMA"];
const CARDIO_FILTER = [
  '"Cardiovascular Diseases"[majr]',
  '"Cardiovascular Agents"[majr]',
  "cardi*[ti]",
  "heart[ti]",
  "coronary[ti]",
  "myocardial[ti]",
  "atrial[ti]",
  "ventricular[ti]",
  "aortic[ti]",
  "valve[ti]",
  "hypertension[ti]",
  '"blood pressure"[ti]',
  "cholesterol[ti]",
  "lipoprotein[ti]",
  "anticoagula*[ti]",
  "cardiovascular[ti]",
  "(stroke[ti] AND (atrial[tiab] OR cardi*[tiab]))",
].join(" OR ");

export const TOPICS: { slug: string; label: string; labelEn: string; term: string }[] = [
  { slug: "tumu", label: "Tümü", labelEn: "All", term: "" },
  { slug: "kalp-yetersizligi", label: "Kalp yetersizliği", labelEn: "Heart failure", term: '"Heart Failure"[mh] OR "heart failure"[tiab]' },
  { slug: "elektrofizyoloji", label: "Elektrofizyoloji", labelEn: "Electrophysiology", term: '"Arrhythmias, Cardiac"[mh] OR "atrial fibrillation"[tiab] OR "pacing"[tiab] OR "ablation"[tiab]' },
  { slug: "koroner", label: "Koroner / girişimsel", labelEn: "Coronary / interventional", term: '"Coronary Artery Disease"[mh] OR "Percutaneous Coronary Intervention"[mh] OR "acute coronary syndrome"[tiab]' },
  { slug: "kapak", label: "Kapak / yapısal", labelEn: "Valve / structural", term: '"Heart Valve Diseases"[mh] OR "TAVI"[tiab] OR "TAVR"[tiab] OR "mitral"[tiab]' },
  { slug: "goruntuleme", label: "Görüntüleme", labelEn: "Imaging", term: '"Echocardiography"[mh] OR "strain"[tiab] OR "cardiac magnetic resonance"[tiab]' },
  { slug: "hipertansiyon", label: "Hipertansiyon", labelEn: "Hypertension", term: '"Hypertension"[mh]' },
];

// NEÜ Meram Tıp Fakültesi yayınları (adres alanında kurum + tıp fakültesi/Meram geçenler)
// NEÜ Tıp Fakültesi Kardiyoloji'nin yer aldığı yayınlar (ilk/son yazar olması gerekmez; katkı yeterli).
// PubMed [ad] araması yazarların adreslerini ayrı ayrı eşleştirdiği için, sonuçlar ayrıca
// tek bir adreste hem "Necmettin Erbakan" hem "Kardiyoloji/Cardiology" geçiyor mu diye kontrol edilir.
export const CLINIC_TERM = '"Necmettin Erbakan"[ad] AND (cardiology[ad] OR kardiyoloji[ad])';
const CLINIC_AFFIL = (a: string) => /erbakan/i.test(a) && /cardiolog|kardiyoloj/i.test(a);

function params(extra: Record<string, string>) {
  const p = new URLSearchParams({ db: "pubmed", retmode: "json", tool: "neu-cardio-web", ...extra });
  if (process.env.NCBI_API_KEY) p.set("api_key", process.env.NCBI_API_KEY);
  return p.toString();
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

// PubMed anahtarsız saniyede 3 istek kabul eder; derlemede birkaç sayfa aynı anda sorunca 429 dönebiliyor.
// Sayfalar önbelleğe alındığı için hata ekranı kalıcı olmasın diye kısa aralıklarla yeniden denenir.
async function getPubMed(url: string): Promise<Response> {
  for (let attempt = 0; ; attempt++) {
    // signal: React aynı istekleri tek yanıta bağlar; signal verilince her deneme gerçekten yeniden gider.
    const res = await fetch(url, { next: { revalidate: REVALIDATE }, signal: AbortSignal.timeout(15_000) }).catch((e) => {
      if (attempt >= 4) throw e;
      return null;
    });
    if (res?.ok) return res;
    if (res && (attempt >= 4 || (res.status !== 429 && res.status < 500))) throw new Error(`PubMed ${res.status}`);
    await wait(700 * 1.7 ** attempt + Math.random() * 800);
  }
}

const getJson = async (url: string) => (await getPubMed(url)).json();

const stripTags = (s: string) =>
  s.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim();

type Summary = {
  uid: string;
  title?: string;
  source?: string;
  pubdate?: string;
  epubdate?: string;
  authors?: { name: string }[];
  articleids?: { idtype: string; value: string }[];
  pubtype?: string[];
  history?: { pubstatus: string; date: string }[];
};

/** PubMed'e eklenme tarihi (Entrez), yoksa yayın tarihi; sıralama için. */
function entrezTime(s: Summary) {
  const h = s.history?.find((x) => x.pubstatus === "entrez") ?? s.history?.find((x) => x.pubstatus === "pubmed");
  const t = Date.parse((h?.date ?? s.epubdate ?? s.pubdate ?? "").replace(/\//g, "-").replace(" ", "T"));
  return Number.isFinite(t) ? t : 0;
}

export function toArticle(s: Summary): Article {
  const authors = s.authors ?? [];
  const doi = s.articleids?.find((a) => a.idtype === "doi")?.value;
  return {
    pmid: s.uid,
    title: stripTags(s.title ?? "").replace(/\.$/, ""),
    journal: s.source ?? "",
    date: s.epubdate || s.pubdate || "",
    authors: authors.length > 3 ? `${authors[0].name} ve ark.` : authors.map((a) => a.name).join(", "),
    doi,
    url: `https://pubmed.ncbi.nlm.nih.gov/${s.uid}/`,
  };
}

// Yorum, düzeltme vb. makale dışı kayıtları ele
const SKIP_TYPES = new Set(["Comment", "Erratum", "Published Erratum", "Retraction Notice", "News", "Retracted Publication"]);

export async function searchPubMed(term: string, opts: { days?: number; max?: number } = {}): Promise<Article[]> {
  const max = opts.max ?? 30;
  // Önce son eklenenlerden geniş bir küme al, sonra PubMed'e eklenme tarihine göre en yeniden eskiye sırala.
  // ("pub_date" sıralaması basılı sayı tarihine göre çalıştığı için yeni çıkan makaleler geride kalıyordu.)
  const search = await getJson(
    `${BASE}/esearch.fcgi?${params({
      term,
      retmax: String(Math.max(max * 5, 200)),
      ...(opts.days ? { datetype: "edat", reldate: String(opts.days) } : {}),
    })}`,
  );
  const ids: string[] = search?.esearchresult?.idlist ?? [];
  if (ids.length === 0) return [];
  const summary = await getJson(`${BASE}/esummary.fcgi?${params({ id: ids.join(",") })}`);
  const result = summary?.result ?? {};
  return ids
    .map((uid) => result[uid] as Summary)
    .filter((s) => s && s.title && !(s.pubtype ?? []).some((t) => SKIP_TYPES.has(t)))
    .sort((a, b) => entrezTime(b) - entrezTime(a))
    .slice(0, max)
    .map(toArticle);
}

export function journalsTerm() {
  const cardio = JOURNALS.filter((j) => !GENERAL_JOURNALS.includes(j));
  const general = GENERAL_JOURNALS.map((j) => `"${j}"[ta]`).join(" OR ");
  return "(" + cardio.map((j) => `"${j}"[ta]`).join(" OR ") + ` OR ((${general}) AND (${CARDIO_FILTER})))`;
}

export async function latestCardiology(topicSlug: string) {
  const topic = TOPICS.find((t) => t.slug === topicSlug) ?? TOPICS[0];
  const term = [journalsTerm(), topic.term && `(${topic.term})`, "hasabstract"].filter(Boolean).join(" AND ");
  return searchPubMed(term, { days: 14, max: 40 });
}

// "Kardiyolojide trend yayınlar": büyük dergilerin son haftalardaki kardiyoloji yayınları.
// Önce randomize çalışma / meta-analiz gibi ses getiren yayınlar, eksik kalırsa diğer orijinal makaleler.
export const TREND_JOURNALS = ["N Engl J Med", "Lancet", "JAMA", "JAMA Cardiol", "Eur Heart J", "Circulation", "J Am Coll Cardiol"];
const TREND_TYPES = '("Randomized Controlled Trial"[pt] OR "Clinical Trial"[pt] OR "Meta-Analysis"[pt] OR "Multicenter Study"[pt])';

export async function trendingCardiology(max = 16) {
  const general = GENERAL_JOURNALS.map((j) => `"${j}"[ta]`).join(" OR ");
  const cardio = TREND_JOURNALS.filter((j) => !GENERAL_JOURNALS.includes(j)).map((j) => `"${j}"[ta]`).join(" OR ");
  const base = `(${cardio} OR ((${general}) AND (${CARDIO_FILTER}))) AND hasabstract NOT (review[pt] OR editorial[pt] OR comment[pt])`;
  const top = await searchPubMed(`${base} AND ${TREND_TYPES}`, { days: 45, max });
  if (top.length >= max) return top;
  const rest = await searchPubMed(base, { days: 21, max: max * 2 });
  const seen = new Set(top.map((a) => a.pmid));
  return [...top, ...rest.filter((a) => !seen.has(a.pmid))].slice(0, max);
}

export async function clinicPublications(max = 20): Promise<Article[]> {
  const search = await getJson(`${BASE}/esearch.fcgi?${params({ term: CLINIC_TERM, retmax: "150", sort: "pub_date" })}`);
  const ids: string[] = search?.esearchresult?.idlist ?? [];
  if (ids.length === 0) return [];
  const res = await getPubMed(`${BASE}/efetch.fcgi?${params({ id: ids.join(","), retmode: "xml" })}`);
  const xml = await res.text();
  const keep = new Set<string>();
  for (const art of xml.split("<PubmedArticle>").slice(1)) {
    const pmid = art.match(/<PMID[^>]*>(\d+)<\/PMID>/)?.[1];
    const affs = [...art.matchAll(/<Affiliation>([\s\S]*?)<\/Affiliation>/g)].map((m) => m[1]);
    if (pmid && affs.some(CLINIC_AFFIL)) keep.add(pmid);
  }
  const verified = ids.filter((id) => keep.has(id)).slice(0, max * 2);
  if (verified.length === 0) return [];
  const summary = await getJson(`${BASE}/esummary.fcgi?${params({ id: verified.join(",") })}`);
  const result = summary?.result ?? {};
  return verified
    .map((uid) => result[uid] as Summary)
    .filter((s) => s && s.title && !(s.pubtype ?? []).some((t) => SKIP_TYPES.has(t)))
    .sort((a, b) => entrezTime(b) - entrezTime(a))
    .slice(0, max)
    .map(toArticle);
}

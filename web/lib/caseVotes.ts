import "server-only";
import { revalidateTag } from "next/cache";
import { googleAccessToken, googleConfigured } from "./sheets";
import { LETTERS, type Letter } from "./questionTypes";

// Kliniğimizden Vakalar: her sorunun aldığı cevaplar. Soru tablosundaki VakaYanitlari sekmesine yazılır.
// Kolonlar: Tarih | SoruID | Cevap

const API = "https://sheets.googleapis.com/v4/spreadsheets";
const DEFAULT_QUESTION_SHEET_ID = "1nrAcMsjEpYmhWThlA5XfKfmCykJ_2w8zCaE00iTaXGI";
const TAB = "VakaYanitlari";
export const VOTES_TAG = "vaka-yanitlari";
const RANGE = encodeURIComponent(`'${TAB}'!A:C`);

export type VoteCounts = Partial<Record<Letter, number>>;

const sheetId = () => process.env.QUESTION_SHEET_ID || DEFAULT_QUESTION_SHEET_ID;
const auth = async () => ({
  Authorization: `Bearer ${await googleAccessToken(["https://www.googleapis.com/auth/spreadsheets"])}`,
  "Content-Type": "application/json",
});

/** Satırları soru bazında harf sayılarına çevirir; başlık ve geçersiz satırlar atlanır. */
export function tally(rows: string[][]): Map<string, VoteCounts> {
  const out = new Map<string, VoteCounts>();
  for (const [, id = "", a = ""] of rows) {
    const letter = a.trim().toUpperCase() as Letter;
    if (!id || !LETTERS.includes(letter)) continue;
    const c = out.get(id) ?? {};
    c[letter] = (c[letter] ?? 0) + 1;
    out.set(id, c);
  }
  return out;
}

export async function allVotes(): Promise<Map<string, VoteCounts>> {
  if (!googleConfigured()) return new Map();
  try {
    const res = await fetch(`${API}/${sheetId()}/values/${RANGE}`, {
      headers: await auth(),
      next: { revalidate: 120, tags: [VOTES_TAG] },
    });
    if (!res.ok) return new Map();
    const data = (await res.json()) as { values?: string[][] };
    return tally(data.values ?? []);
  } catch {
    return new Map();
  }
}

async function ensureTab(headers: Record<string, string>) {
  const res = await fetch(`${API}/${sheetId()}:batchUpdate`, {
    method: "POST",
    headers,
    body: JSON.stringify({ requests: [{ addSheet: { properties: { title: TAB } } }] }),
    cache: "no-store",
  });
  // Sekme zaten varsa 400 döner; o durumda da devam edilir.
  if (!res.ok && res.status !== 400) throw new Error(`Google Sheets hatası (${res.status})`);
}

export async function saveVote(id: string, a: Letter) {
  const headers = await auth();
  const headUrl = `${API}/${sheetId()}/values/${encodeURIComponent(`'${TAB}'!A1:C1`)}`;
  let head = await fetch(headUrl, { headers, cache: "no-store" });
  if (head.status === 400) {
    await ensureTab(headers);
    head = await fetch(headUrl, { headers, cache: "no-store" });
  }
  const first = head.ok ? ((await head.json()) as { values?: string[][] }).values?.[0] : undefined;
  const rows: string[][] = [];
  if (!first?.length) rows.push(["Tarih", "SoruID", "Cevap"]);
  rows.push([new Date().toISOString(), id, a]);
  const res = await fetch(`${API}/${sheetId()}/values/${RANGE}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`, {
    method: "POST",
    headers,
    body: JSON.stringify({ values: rows }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Google Sheets hatası (${res.status})`);
  revalidateTag(VOTES_TAG, { expire: 0 });
}

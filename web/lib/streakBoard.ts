import "server-only";
import { revalidateTag } from "next/cache";
import { googleAccessToken, googleConfigured } from "./sheets";
import type { Letter } from "./questionTypes";

// Teorik soru bankası "Seri" liderlik tablosu. Soru tablosundaki SeriLiderleri sekmesine yazılır.
// Kolonlar: Tarih | İsim | Seri | Soru

const API = "https://sheets.googleapis.com/v4/spreadsheets";
const DEFAULT_QUESTION_SHEET_ID = "1nrAcMsjEpYmhWThlA5XfKfmCykJ_2w8zCaE00iTaXGI";
const TAB = "SeriLiderleri";
export const STREAK_TAG = "seri-liderleri";
export const STREAK_SECONDS = 30;
const RANGE = encodeURIComponent(`'${TAB}'!A:D`);

export type StreakEntry = { name: string; streak: number; date: string };
export type StreakAnswer = { id: string; a: Letter | null };

const sheetId = () => process.env.QUESTION_SHEET_ID || DEFAULT_QUESTION_SHEET_ID;
const auth = async () => ({
  Authorization: `Bearer ${await googleAccessToken(["https://www.googleapis.com/auth/spreadsheets"])}`,
  "Content-Type": "application/json",
});

/** İsim/rumuz: baştaki/sondaki boşluk, kontrol karakterleri ve tablo formülleri temizlenir. */
export function cleanName(raw: unknown): string {
  const s = String(raw ?? "")
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^[=+\-@]+/, "")
    .slice(0, 24)
    .trim();
  return s;
}

/**
 * Seriyi sunucuda yeniden hesaplar: süre dolan (a = null) soru seriyi bozmaz ve saymaz,
 * ilk yanlışta seri biter. Aynı soru iki kez sayılmaz, bilinmeyen soru kabul edilmez.
 */
export function scoreStreak(answers: StreakAnswer[], key: Map<string, Letter>): number | null {
  const seen = new Set<string>();
  let streak = 0;
  for (const { id, a } of answers) {
    const correct = key.get(id);
    if (!correct || seen.has(id)) return null;
    seen.add(id);
    if (a === null) continue;
    if (a !== correct) break;
    streak++;
  }
  return streak;
}

/** Her isim için en iyi seri; büyükten küçüğe, eşitlikte önce ulaşan üstte. */
export function rank(rows: string[][], top = 3): StreakEntry[] {
  const best = new Map<string, StreakEntry>();
  for (const [date = "", name = "", s = ""] of rows) {
    const streak = Number(s);
    if (!name || !Number.isFinite(streak) || streak <= 0) continue;
    const k = name.toLocaleLowerCase("tr");
    const cur = best.get(k);
    if (!cur || streak > cur.streak) best.set(k, { name, streak, date });
  }
  return [...best.values()].sort((a, b) => b.streak - a.streak || a.date.localeCompare(b.date)).slice(0, top);
}

export async function topStreaks(top = 3): Promise<StreakEntry[]> {
  if (!googleConfigured()) return [];
  try {
    const res = await fetch(`${API}/${sheetId()}/values/${RANGE}`, {
      headers: await auth(),
      next: { revalidate: 300, tags: [STREAK_TAG] },
    });
    if (!res.ok) return [];
    const data = (await res.json()) as { values?: string[][] };
    const rows = data.values ?? [];
    return rank(rows[0]?.[1] === "İsim" ? rows.slice(1) : rows, top);
  } catch {
    return [];
  }
}

export async function saveStreak(name: string, streak: number, asked: number) {
  const headers = await auth();
  const head = await fetch(`${API}/${sheetId()}/values/${encodeURIComponent(`'${TAB}'!A1:D1`)}`, { headers, cache: "no-store" });
  const first = head.ok ? ((await head.json()) as { values?: string[][] }).values?.[0] : undefined;
  const rows: (string | number)[][] = [];
  if (!first?.length) rows.push(["Tarih", "İsim", "Seri", "Soru"]);
  rows.push([new Date().toISOString(), name, streak, asked]);
  const res = await fetch(`${API}/${sheetId()}/values/${RANGE}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`, {
    method: "POST",
    headers,
    body: JSON.stringify({ values: rows }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Google Sheets hatası (${res.status})`);
  revalidateTag(STREAK_TAG, { expire: 0 });
}

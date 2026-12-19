import { bySection, loadQuestionBank } from "@/lib/questionBank";
import { LETTERS, type Letter } from "@/lib/questionTypes";
import { cleanName, saveStreak, scoreStreak, topStreaks, type StreakAnswer } from "@/lib/streakBoard";

// Teorik soru bankası seri liderlik tablosu: GET ilk 3 (?n ile en fazla 10), POST biten seriyi kaydeder.
const json = (status: number, body: unknown) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

// Basit hız sınırı (sunucu örneği içinde): IP başına dakikada 5 kayıt.
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 5;
}

// ?n=10: soru odasındaki "Tümünü gör" listesi için en fazla ilk 10.
const topN = (request: Request) => Math.max(1, Math.min(10, Number(new URL(request.url).searchParams.get("n")) || 3));

export async function GET(request: Request) {
  return json(200, { top: await topStreaks(topN(request)) });
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "?";
  if (limited(ip)) return json(429, { error: "Çok sık kayıt gönderildi." });
  let body: { name?: unknown; answers?: unknown };
  try {
    body = await request.json();
  } catch {
    return json(400, { error: "Geçersiz istek." });
  }
  const name = cleanName(body.name);
  if (!name) return json(400, { error: "İsim veya rumuz gerekli." });
  if (!Array.isArray(body.answers) || body.answers.length > 1000) return json(400, { error: "Geçersiz istek." });
  const answers: StreakAnswer[] = [];
  for (const x of body.answers as { id?: unknown; a?: unknown }[]) {
    const a = x?.a === null ? null : LETTERS.includes(x?.a as Letter) ? (x.a as Letter) : undefined;
    if (typeof x?.id !== "string" || a === undefined) return json(400, { error: "Geçersiz istek." });
    answers.push({ id: x.id, a });
  }
  const bank = await loadQuestionBank();
  const key = new Map(bySection(bank.questions, "theory").map((q) => [q.id, q.correct] as const));
  const streak = scoreStreak(answers, key);
  if (streak === null) return json(400, { error: "Geçersiz istek." });
  let saved = false;
  if (streak > 0 && bank.origin === "google") {
    try {
      await saveStreak(name, streak, answers.length);
      saved = true;
    } catch {
      saved = false;
    }
  }
  return json(200, { streak, saved, top: await topStreaks(topN(request)) });
}

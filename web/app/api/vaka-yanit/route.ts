import { bySection, loadQuestionBank } from "@/lib/questionBank";
import { LETTERS, type Letter } from "@/lib/questionTypes";
import { allVotes, saveVote } from "@/lib/caseVotes";

// Kliniğimizden Vakalar cevap istatistiği: GET ?id= sayıları döner, POST {id, a} bir cevap kaydeder.
const json = (status: number, body: unknown) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

// Basit hız sınırı (sunucu örneği içinde): IP başına dakikada 30 cevap.
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 30;
}

export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("id") || "";
  if (!id) return json(400, { error: "Geçersiz istek." });
  return json(200, { counts: (await allVotes()).get(id) ?? {} });
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "?";
  if (limited(ip)) return json(429, { error: "Çok sık istek gönderildi." });
  let body: { id?: unknown; a?: unknown };
  try {
    body = await request.json();
  } catch {
    return json(400, { error: "Geçersiz istek." });
  }
  const a = body.a as Letter;
  if (typeof body.id !== "string" || !LETTERS.includes(a)) return json(400, { error: "Geçersiz istek." });
  const bank = await loadQuestionBank();
  const q = bySection(bank.questions, "neu").find((x) => x.id === body.id);
  if (!q?.options?.some((o) => o.letter === a)) return json(400, { error: "Geçersiz istek." });
  let saved = false;
  if (bank.origin === "google") {
    try {
      await saveVote(q.id, a);
      saved = true;
    } catch {
      saved = false;
    }
  }
  return json(200, { saved, counts: (await allVotes()).get(q.id) ?? {} });
}

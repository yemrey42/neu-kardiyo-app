// Seri liderleri listesi (ilk 3); hem sunucu hem istemci bileşenlerinde kullanılır.

export type Leader = { name: string; streak: number };

const MEDALS = ["🥇", "🥈", "🥉"];

export function StreakLeaders({ top, me }: { top: Leader[]; me?: string }) {
  return (
    <ol className="mt-3 space-y-2">
      {[0, 1, 2].map((i) => top[i] ?? { name: "—", streak: 0 }).map((l, i) => (
        <li
          key={i}
          className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm ${me && l.name.toLocaleLowerCase("tr") === me.toLocaleLowerCase("tr") ? "bg-amber-100/80" : "bg-white/70"}`}
        >
          <span className="text-xl" aria-label={`${i + 1}.`}>
            {MEDALS[i]}
          </span>
          <span className="min-w-0 flex-1 truncate font-medium text-slate-800">{l.name}</span>
          <span className="tabular-nums font-semibold text-brand">{l.streak || ""}</span>
        </li>
      ))}
    </ol>
  );
}

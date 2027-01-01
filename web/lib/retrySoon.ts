import "server-only";
import { unstable_cache } from "next/cache";

const tick = unstable_cache(async () => 0, ["kisa-omurlu-sayfa"], { revalidate: 60 });

/** Dış kaynak hata verdiğinde çağrılır: önbelleğe alınan sayfa saatlerce hatalı kalmasın, 1 dakika sonra yeniden üretilsin. */
export async function retrySoon() {
  await tick();
}

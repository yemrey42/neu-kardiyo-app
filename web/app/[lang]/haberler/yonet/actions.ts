"use server";

import { revalidatePath, updateTag } from "next/cache";
import { currentUser, canEditNews } from "@/lib/supabaseServer";
import { NEWS_TAG } from "@/lib/newsPosts";

/** Paylaşım eklendikten / değiştikten sonra haber sayfalarını hemen yeniler. */
export async function refreshNews() {
  if (!canEditNews(await currentUser())) return;
  updateTag(NEWS_TAG);
  revalidatePath("/[lang]/klinigimiz", "page");
  revalidatePath("/[lang]/haberler", "page");
  revalidatePath("/[lang]/haberler/[slug]", "page");
}

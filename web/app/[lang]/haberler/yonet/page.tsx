import type { Metadata } from "next";
import { PageTitle } from "@/components/PageTitle";
import { TeamGate } from "@/components/TeamGate";
import { currentUser, canEditNews } from "@/lib/supabaseServer";
import { allPosts } from "@/lib/newsPosts";
import { NewsAdmin } from "./NewsAdmin";

export const metadata: Metadata = { title: "Haber Yönetimi", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function NewsAdminPage() {
  const user = await currentUser();
  if (!user)
    return <TeamGate next="/haberler/yonet" title="Haber Yönetimi" text="Haber ve anı paylaşımı için hesabınızla giriş yapın." note="" />;
  if (!canEditNews(user))
    return <PageTitle tone="amber" title="Haber Yönetimi" desc="Bu hesabın haber paylaşma yetkisi yok." />;
  const posts = await allPosts(true);
  return (
    <>
      <PageTitle tone="amber" title="Haber Yönetimi" desc={`Giriş: ${user.email}`} />
      <NewsAdmin initial={posts} />
    </>
  );
}

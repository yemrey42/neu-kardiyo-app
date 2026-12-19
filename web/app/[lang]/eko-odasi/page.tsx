import type { Metadata } from "next";
import { RoomLobby } from "@/components/RoomLobby";
import { currentUserEmail } from "@/lib/supabaseServer";
import { getLang } from "@/lib/lang";
import { tx } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  return { title: tx(await getLang(), "Ekokardiyografi Odası", "Echocardiography Room") };
}

// Sayfa herkese açık; rapor asistanı ve artefakt modülü giriş ister (kartta kilit işareti).
export default async function ImagingPage() {
  const signedIn = !!(await currentUserEmail());
  const lang = await getLang();
  return <RoomLobby room="echo" lang={lang} signedIn={signedIn} />;
}

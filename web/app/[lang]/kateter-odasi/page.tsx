import type { Metadata } from "next";
import { RoomLobby } from "@/components/RoomLobby";
import { getLang } from "@/lib/lang";
import { tx } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  return { title: tx(await getLang(), "Kateter Odası", "Cath Lab") };
}

export default async function CathLabPage() {
  const lang = await getLang();
  return <RoomLobby room="cath" lang={lang} signedIn={false} />;
}

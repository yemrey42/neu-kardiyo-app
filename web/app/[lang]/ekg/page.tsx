import type { Metadata } from "next";
import { RoomLobby } from "@/components/RoomLobby";
import { getLang } from "@/lib/lang";
import { tx } from "@/lib/i18n";
import { ekgErisimi } from "@/lib/ekgErisim";

export async function generateMetadata(): Promise<Metadata> {
  return { title: tx(await getLang(), "EKG Odası", "ECG Room") };
}

export default async function EkgRoomPage() {
  const [lang, signedIn] = await Promise.all([getLang(), ekgErisimi()]);
  return <RoomLobby room="ekg" lang={lang} signedIn={signedIn} />;
}

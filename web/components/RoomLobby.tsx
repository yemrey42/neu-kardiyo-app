import "@/app/[lang]/neu-fonts.css";
import "@/app/[lang]/neu-room.css";
import { roomLobbyHtml, type Room } from "@/lib/roomLobby";

// Koyu, sayfa genişliğinde oda girişi: sitenin üst menüsü ile alt bilgisi arasını doldurur
// (main'in py-10 boşluğu negatif kenar boşluğuyla kapatılır).
export function RoomLobby({ room, lang, signedIn }: { room: Room; lang: "tr" | "en"; signedIn: boolean }) {
  return (
    <section
      className="neu-room relative left-1/2 -my-10 w-screen -translate-x-1/2"
      data-room={room}
      data-lang={lang}
      dangerouslySetInnerHTML={{ __html: roomLobbyHtml(room, lang, signedIn) }}
    />
  );
}

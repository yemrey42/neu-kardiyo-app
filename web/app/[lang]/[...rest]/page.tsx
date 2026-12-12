import { notFound } from "next/navigation";

// Bilinmeyen adresler dil düzenindeki 404 sayfasına düşsün.
export default function CatchAll() {
  notFound();
}

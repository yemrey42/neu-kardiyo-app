import type { Metadata } from "next";
import Link from "@/components/LocalLink";
import { PageTitle } from "@/components/PageTitle";
import { PhotoMasonry } from "@/components/PhotoMasonry";
import { folderPhotos } from "@/lib/trainingMedia";

export const metadata: Metadata = { title: "Kongrelerden Kareler" };

// Fotoğraflar web/public/kongre-kareleri klasöründen derleme sırasında okunur (sayfa statik).
export default async function CongressPhotosPage() {
  const photos = await folderPhotos("kongre-kareleri");
  return (
    <>
      <Link href="/asistan" className="text-sm text-brand">← Asistan Odası</Link>
      <div className="mt-4">
        <PageTitle tone="amber" title="Kongrelerden Kareler" desc="Asistanlarımızın bilimsel kongrelerde aldığı görevlerden kareler." />
      </div>
      {photos.length > 0 ? <PhotoMasonry photos={photos} /> : <p className="text-slate-500">Fotoğraflar yakında eklenecek.</p>}
    </>
  );
}

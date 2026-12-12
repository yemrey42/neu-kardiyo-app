import type { Metadata } from "next";
import Link from "@/components/LocalLink";
import { PageTitle } from "@/components/PageTitle";
import { PhotoMasonry } from "@/components/PhotoMasonry";
import { folderPhotos } from "@/lib/trainingMedia";
import { getLang } from "@/lib/lang";
import { tx } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  return { title: tx(await getLang(), "Kongrelerden Kareler", "Snapshots from Congresses") };
}

// Fotoğraflar web/public/kongre-kareleri klasöründen derleme sırasında okunur (sayfa statik).
export default async function CongressPhotosPage() {
  const [photos, lang] = await Promise.all([folderPhotos("kongre-kareleri"), getLang()]);
  return (
    <>
      <Link href="/asistan" className="text-sm text-brand">{tx(lang, "← Asistan Odası", "← Residents' Room")}</Link>
      <div className="mt-4">
        <PageTitle tone="amber" title={tx(lang, "Kongrelerden Kareler", "Snapshots from Congresses")} desc={tx(lang, "Asistanlarımızın bilimsel kongrelerde aldığı görevlerden kareler.", "Snapshots of our residents presenting and taking part in scientific congresses.")} />
      </div>
      {photos.length > 0 ? <PhotoMasonry photos={photos} /> : <p className="text-slate-500">{tx(lang, "Fotoğraflar yakında eklenecek.", "Photos will be added soon.")}</p>}
    </>
  );
}

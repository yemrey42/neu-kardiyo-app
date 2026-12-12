import type { Metadata } from "next";
import { PageTitle } from "@/components/PageTitle";

export const metadata: Metadata = { title: "KVKK Aydınlatma Metni" };

export default function KvkkPage() {
  return (
    <div className="max-w-3xl space-y-4 leading-relaxed">
      <PageTitle title="KVKK Aydınlatma Metni" />
      <h2 className="text-lg font-semibold">İşlenen veriler</h2>
      <p>
        Site ziyaretçilerinden zorunlu çerezler dışında kişisel veri toplanmaz. Ekip üyelerinin e-posta adresi yalnızca
        giriş için işlenir.
      </p>
      <p>
        Klinik çalışmalar bölümünde hastalara ait kimliği belirleyici hiçbir bilgi (ad, soyad, T.C. kimlik numarası,
        telefon, dosya numarası vb.) tutulmaz; veriler çalışmaya özel takma kodlarla kaydedilir. Sitede yer alan vaka
        görüntüleri ve videoları da hastaya ait kimlik bilgisi içermez; yalnızca eğitim amacıyla, anonim olarak
        paylaşılır.
      </p>
      <h2 className="text-lg font-semibold">İletişim</h2>
      <p>
        <a href="mailto:yemre9194@gmail.com" className="text-brand hover:underline">
          yemre9194@gmail.com
        </a>
      </p>
    </div>
  );
}

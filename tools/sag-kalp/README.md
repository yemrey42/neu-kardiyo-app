# Sağ Kalp ve Pulmoner Hipertansiyon (Eko Odası, girişli)

Sayfa: `/eko-odasi/sag-kalp`. İçerik `web/app/api/sag-kalp/route.ts` üzerinden yalnızca giriş yapan ekibe verilir.
Genetik KMP modülüyle aynı düzen: depo herkese açık olduğu için metin ve kılavuz görselleri **düz hâliyle eklenmez**,
`web/gizli/sag-kalp/*.enc` olarak şifreli durur ve sunucuda `GOOGLE_PRIVATE_KEY` ile açılır (`web/lib/gizliModul.ts`).
Kaynak dosya ve TR→EN sözlük proje dosyalarındadır (`sag-kalp/`).

Yeni sürüm gelince (acorn ve Pillow gerekir):

    python3 -I tools/sag-kalp/ayir.py NEU-EKO-Sag-Kalp.html /tmp/sag
    node tools/eko-3b/apply.js ceviri-tr-en.json /tmp/sag/modul.html /tmp/sag/modul-en.html
    python3 -I tools/sag-kalp/en-duzelt.py /tmp/sag/modul-en.html
    node tools/genetik-kmp/sifrele.mjs sag-kalp /tmp/sag

Yeni Türkçe metinleri `tools/eko-3b/extract.js` ile bulup sözlüğe ekleyin.
Google anahtarı değişirse şifreleme yeniden çalıştırılır. Yayın sonrası denetim: girişsiz `GET /api/sag-kalp` 401 dönmeli (503 ise anahtar eşleşmiyor).

# Eko Artefakt Atlası (Eko Odası, girişli)

Sayfa: `/eko-odasi/artefakt-atlasi`. İçerik `web/app/api/artefakt-atlasi/route.ts` üzerinden yalnızca giriş yapan ekibe verilir.
Genetik KMP modülüyle aynı düzen: depo herkese açık olduğu için metin ve kılavuz şekilleri **düz hâliyle eklenmez**,
`web/gizli/artefakt-atlasi/*.enc` olarak şifreli durur ve sunucuda `GOOGLE_PRIVATE_KEY` ile açılır (`web/lib/gizliModul.ts`).
Kaynak dosya ve TR→EN sözlük proje dosyalarındadır (`artefakt-atlasi/`).

Yeni sürüm gelince (acorn gerekir):

    python3 -I tools/artefakt-atlasi/ayir.py NEU-EKO-Artefakt-Atlasi.html /tmp/atlas
    node tools/eko-3b/apply.js ceviri-tr-en.json /tmp/atlas/modul.html /tmp/atlas/modul-en.html
    python3 -I tools/artefakt-atlasi/en-duzelt.py /tmp/atlas/modul-en.html
    node tools/genetik-kmp/sifrele.mjs artefakt-atlasi /tmp/atlas

Yeni Türkçe metinleri `tools/eko-3b/extract.js` ile bulup sözlüğe ekleyin.
Google anahtarı değişirse şifreleme yeniden çalıştırılır. Yayın sonrası denetim: girişsiz `GET /api/artefakt-atlasi` 401 dönmeli (503 ise anahtar eşleşmiyor).

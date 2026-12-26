# Genetik KMP modülü (Eko Odası, girişli)

Sayfa: `/eko-odasi/genetik-kmp`. İçerik `web/app/api/genetik-kmp/route.ts` üzerinden yalnızca giriş yapan ekibe verilir.
Bu depo herkese açık olduğu için modülün metni ve kılavuz görüntüleri **düz hâliyle eklenmez**;
`web/gizli/genetik-kmp/*.enc` olarak şifreli durur ve sunucuda `GOOGLE_PRIVATE_KEY` ile açılır.
Kaynak dosya ve TR→EN sözlük proje dosyalarındadır (`genetik-kmp/`).

Yeni sürüm gelince (acorn gerekir):

    python3 tools/genetik-kmp/ayir.py NEU-Genetik-KMP.html /tmp/kmp
    node tools/eko-3b/apply.js ceviri-tr-en.json /tmp/kmp/modul.html /tmp/kmp/modul-en.html
    python3 tools/genetik-kmp/en-duzelt.py /tmp/kmp/modul-en.html
    node tools/genetik-kmp/sifrele.mjs /tmp/kmp

Yeni Türkçe metinleri `tools/eko-3b/extract.js` ile bulup sözlüğe ekleyin.

**Google servis hesabı anahtarı değişirse** aynı adımları yeniden çalıştırıp yayınlayın; yoksa modül 503 verir.
Yayın sonrası denetim: girişsiz `GET /api/genetik-kmp` 401 dönmeli (503 ise anahtar eşleşmiyor).

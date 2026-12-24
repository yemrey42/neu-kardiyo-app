# Simülatörlerin İngilizce kopyaları

`web/public/simulasyon/hemodinami-en.html` ve `kateterizasyon-en.html`, Türkçe dosyalardan
sözlükle üretilir (araç: `tools/eko-3b/apply.js`, acorn gerekir):

    node tools/eko-3b/apply.js tools/simulasyon/ceviri-hemodinami-tr-en.json \
      web/public/simulasyon/hemodinami.html web/public/simulasyon/hemodinami-en.html
    node tools/eko-3b/apply.js tools/simulasyon/ceviri-kateterizasyon-tr-en.json \
      web/public/simulasyon/kateterizasyon.html web/public/simulasyon/kateterizasyon-en.html

Sonra `python3 tools/simulasyon/post.py` ile iki EN dosyayı düzeltin (ondalık nokta, yüzde işareti sonda).
Kalan Türkçeyi `node tools/eko-3b/extract.js out.json dosya.html` ile kontrol edin.
`ventriküler`, `büyük arter`, `yok` gibi iç anahtarlar çevrilmez.

Transseptal: `transseptal-en.html` = aynı dosya, `<html lang="en">` ve `mount("en")`.

Kalp atlası ve eko raporlama modülü aynı yolla üretilir:

    node tools/eko-3b/apply.js tools/simulasyon/ceviri-kalp-atlasi-tr-en.json \
      web/public/simulasyon/kalp-atlasi.html web/public/simulasyon/kalp-atlasi-en.html
    node tools/eko-3b/apply.js tools/simulasyon/ceviri-eko-raporlama-tr-en.json \
      web/public/moduller/eko-raporlama-artefakt.html web/public/moduller/eko-raporlama-artefakt-en.html
    python3 tools/simulasyon/post.py web/public/moduller/eko-raporlama-artefakt-en.html

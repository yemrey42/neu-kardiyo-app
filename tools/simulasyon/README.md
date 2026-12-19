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

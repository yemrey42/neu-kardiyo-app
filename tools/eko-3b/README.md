# 3B Kalp aracı: güncelleme ve İngilizce kopya

emre'nin tek dosyalık `NEU-Eko-3D.html` sürümünü siteye koymak için:

1. `python3 tools/eko-3b/split.py NEU-Eko-3D.html web/public/araclar/eko-3b`
   (gömülü `embedded` JSON'u dosyalara açar, karo görselleri `const tiles` içinde kalır)
2. İngilizce kopya (`index.en.html` + `apps/en/*.html`):
   ```
   cd web/public/araclar/eko-3b && mkdir -p apps/en
   node ../../../../tools/eko-3b/apply.js ../../../../tools/eko-3b/ceviri-tr-en.json index.html index.en.html
   for f in AVA Mitral Pulmoner Sant Trikuspit; do node ../../../../tools/eko-3b/apply.js ../../../../tools/eko-3b/ceviri-tr-en.json apps/NEU-$f.html apps/en/NEU-$f.html; done
   python3 ../../../../tools/eko-3b/post.py index.en.html apps/en/*.html
   ```
   `apply.js` `acorn` paketini ister (`ACORN=/yol/acorn` ile verilebilir). Kalan Türkçe metinleri bulmak için
   `node tools/eko-3b/extract.js out.json index.en.html apps/en/*.html` çalıştırıp Türkçe karakter içerenlere bakın,
   yenilerini `ceviri-tr-en.json`'a ekleyin. Elle yapılan küçük düzeltmeler: Sant'ta `chip3d` "3D" ve 3B etiket listesinde `'Aorta'`.

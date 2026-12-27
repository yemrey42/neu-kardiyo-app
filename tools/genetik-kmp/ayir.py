"""emre'nin tek dosyalık NEU-Genetik-KMP.html dosyasını site için ayırır:
  modul.html    (metin + kod; fontlar sitedeki /odalar/ kopyalarından)
  gorseller.js  (kılavuz görüntüleri: const raw=[...])
Kullanım: python3 tools/genetik-kmp/ayir.py NEU-Genetik-KMP.html CIKTI_KLASORU"""
import pathlib, re, sys

src, out = sys.argv[1], pathlib.Path(sys.argv[2])
s = open(src, encoding="utf8").read()

s, n = re.subn(r'<style id="neu-fonts">.*?</style>',
    '<style id="neu-fonts">/* Inter ve Space Grotesk, SIL OFL 1.1: /odalar/FONTLAR.txt */'
    '@font-face{font-family:NeuSans;src:url(/odalar/NeuSans.woff2) format("woff2");font-weight:100 900;font-display:swap}'
    '@font-face{font-family:NeuGrotesk;src:url(/odalar/NeuGrotesk.woff) format("woff");font-weight:700;font-display:swap}</style>',
    s, flags=re.S)
assert n == 1, "font bloğu bulunamadı"

m = re.search(r"^const raw=(\[\[.*?\]\]);\n", s, flags=re.M)
assert m, "görsel dizisi bulunamadı"
s = s[:m.start()] + s[m.end():]
assert s.count("<script>") == 1
s = s.replace("<script>", '<script src="/api/genetik-kmp?d=gorseller"></script>\n<script>')
assert "base64," not in s

# Kılavuz penceresindeki izin/gizlilik yazıları sitede gösterilmez (emre, 2026-12-27); tek satır kaynak kalır.
s, n = re.subn(r"<h3>Görüntüler</h3><p>EKO ve KMR görüntüleri[^\n]*</p>\n",
    "<p>Görüntüler: © 2026 Elsevier Inc. / ASE. Renkli odak işaretleri eğitim için eklenmiştir.</p>\n", s)
assert n == 1, "Görüntüler bölümü bulunamadı"

out.mkdir(parents=True, exist_ok=True)
(out / "modul.html").write_text(s, encoding="utf8")
(out / "gorseller.js").write_text("const raw=" + m[1] + ";\n", encoding="utf8")

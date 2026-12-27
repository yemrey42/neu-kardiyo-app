"""emre'nin tek dosyalık NEU-EKO-Sag-Kalp.html dosyasını site için ayırır:
  modul.html       (metin + kod; fontlar sitedeki /odalar/ kopyalarından)
  kucuk.js         (şerit ve liste için küçültülmüş resimler: const THUMB=[...])
  sekil-N.jpg      (44 görsel, N = 0…43; sayfa yalnızca açılan görseli tam boy indirir)
Kullanım (Pillow gerekir): python3 -I tools/sag-kalp/ayir.py NEU-EKO-Sag-Kalp.html CIKTI_KLASORU"""
import base64, io, json, pathlib, re, sys
from PIL import Image

src, out = sys.argv[1], pathlib.Path(sys.argv[2])
s = open(src, encoding="utf8").read()
out.mkdir(parents=True, exist_ok=True)

s, n = re.subn(r'<style id="neu-fonts">.*?</style>(?:\s*<!--.*?-->)?',
    '<style id="neu-fonts">/* Inter ve Space Grotesk, SIL OFL 1.1: /odalar/FONTLAR.txt */'
    '@font-face{font-family:NeuSans;src:url(/odalar/NeuSans.woff2) format("woff2");font-weight:100 900;font-display:swap}'
    '@font-face{font-family:NeuGrotesk;src:url(/odalar/NeuGrotesk.woff) format("woff");font-weight:700;font-display:swap}</style>',
    s, flags=re.S)
assert n == 1, "font bloğu bulunamadı"

ad = "const orig="
assert s.count(ad) == 1, ad
i = s.index(ad) + len(ad)
gorseller, uz = json.JSONDecoder().raw_decode(s[i:])
assert len(gorseller) == 44, "44 görsel bekleniyor (web/app/api/sag-kalp/route.ts)"
kucuk = []
for k, v in enumerate(gorseller):
    bas, veri = v.split(",", 1)
    assert bas == "data:image/jpeg;base64", bas
    ham = base64.b64decode(veri)
    (out / f"sekil-{k}.jpg").write_bytes(ham)
    im = Image.open(io.BytesIO(ham)).convert("RGB")
    im.thumbnail((480, 480), Image.LANCZOS)
    b = io.BytesIO()
    im.save(b, "WEBP", quality=74, method=6)
    kucuk.append("data:image/webp;base64," + base64.b64encode(b.getvalue()).decode())
s = s[:i] + json.dumps([f"/api/sag-kalp?d=sekil-{k}" for k in range(44)], separators=(",", ":")) + s[i + uz:]
(out / "kucuk.js").write_text("const THUMB=" + json.dumps(kucuk, separators=(",", ":")) + ";\n", encoding="utf8")

# Kılavuz penceresindeki izin/gizlilik yazıları sitede gösterilmez (emre, 2026-12-27); tek satır kaynak kalır.
i = s.index("<h3>Görüntüler ve gizlilik</h3>")
j = s.index("yerini tutmaz.</p>'", i) + len("yerini tutmaz.</p>'")
assert j - i < 1200
s = s[:i] + "<p class=\"fine\">Görseller: © 2025 Elsevier Inc. / ASE. Şekil 1: Lanqi Hua, RCDS.</p>'" + s[j:]

for a, b in [
    ("(photos?photos[a.id]:sketch(a))", "(photos?(mini?THUMB:photos)[a.id]:sketch(a))"),
    ("<script>", '<script src="/api/sag-kalp?d=kucuk"></script>\n<script>'),
]:
    assert s.count(a) == 1, (a, s.count(a))
    s = s.replace(a, b)
assert "base64," not in s
(out / "modul.html").write_text(s, encoding="utf8")

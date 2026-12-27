"""emre'nin tek dosyalık NEU-EKO-Artefakt-Atlasi.html dosyasını site için ayırır:
  modul.html       (metin + kod; fontlar sitedeki /odalar/ kopyalarından)
  kucuk.js         (küçük resimler: const THUMB={...})
  sekil-N.webp     (45 şekil; sayfa yalnızca açılan şekli indirir)
Kullanım: python3 -I tools/artefakt-atlasi/ayir.py NEU-EKO-Artefakt-Atlasi.html CIKTI_KLASORU"""
import base64, json, pathlib, re, sys

src, out = sys.argv[1], pathlib.Path(sys.argv[2])
s = open(src, encoding="utf8").read()
out.mkdir(parents=True, exist_ok=True)

s, n = re.subn(r'<style id="neu-fonts">.*?</style>(?:\s*<!--.*?-->)?',
    '<style id="neu-fonts">/* Inter ve Space Grotesk, SIL OFL 1.1: /odalar/FONTLAR.txt */'
    '@font-face{font-family:NeuSans;src:url(/odalar/NeuSans.woff2) format("woff2");font-weight:100 900;font-display:swap}'
    '@font-face{font-family:NeuGrotesk;src:url(/odalar/NeuGrotesk.woff) format("woff");font-weight:700;font-display:swap}</style>',
    s, flags=re.S)
assert n == 1, "font bloğu bulunamadı"


def nesne(ad):
    """`ad` ile başlayan JSON nesnesinin başı, sonu ve değeri."""
    assert s.count(ad) == 1, ad
    i = s.index(ad) + len(ad)
    v, uz = json.JSONDecoder().raw_decode(s[i:])
    return i, i + uz, v


i, j, sekiller = nesne("SOURCE=")
assert list(sekiller) == [str(k) for k in range(1, 46)], "45 şekil bekleniyor (web/app/api/artefakt-atlasi/route.ts)"
for k, v in sekiller.items():
    bas, veri = v.split(",", 1)
    assert bas == "data:image/webp;base64", bas
    (out / f"sekil-{k}.webp").write_bytes(base64.b64decode(veri))
s = s[:i] + json.dumps({k: f"/api/artefakt-atlasi?d=sekil-{k}" for k in sekiller}, separators=(",", ":")) + s[j:]

i, j, kucuk = nesne("const THUMB=")
(out / "kucuk.js").write_text("const THUMB=" + json.dumps(kucuk, separators=(",", ":")) + ";\n", encoding="utf8")
s = s[: i - len("const THUMB=")] + s[j:].removeprefix(";")
assert s.count("<script>") == 1
s = s.replace("<script>", '<script src="/api/artefakt-atlasi?d=kucuk"></script>\n<script>')
assert "base64," not in s

# Kılavuz penceresindeki izin/gizlilik yazıları sitede gösterilmez (emre, 2026-12-27); tek satır kaynak kalır.
s, n = re.subn(r" <p>\$\{PRIVATE\?'Bu kişisel inceleme[^\n]*</p>\n <p>© 2026\.[^\n]*</p>\n",
    " <p>Görseller: © 2026 Elsevier Inc. / ASE. Şekil 40A: Bertrand ve ark.</p>\n", s)
assert n == 1, "izin yazısı bulunamadı"
assert s.count("${PRIVATE?'Kişisel inceleme · ':''}") == 1
s = s.replace("${PRIVATE?'Kişisel inceleme · ':''}", "")
(out / "modul.html").write_text(s, encoding="utf8")

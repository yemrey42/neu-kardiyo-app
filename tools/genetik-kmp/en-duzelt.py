"""İngilizce kopyaya son düzeltmeler: yüzde işareti sona, ondalık nokta, "s." -> "p.", stil içindeki metinler.
Kullanım: python3 tools/genetik-kmp/en-duzelt.py modul-en.html"""
import re, sys

f = sys.argv[1]
s = open(f, encoding="utf8").read()
OPT = "{minimumFractionDigits:1,maximumFractionDigits:1}"
for a, b, n in [
    ("pt='%'+p.toLocaleString('en-US'," + OPT + ")", "pt=p.toLocaleString('en-US'," + OPT + ")+'%'", 1),
    ("<b>%${o.p.toLocaleString('en-US'," + OPT + ")}</b>", "<b>${o.p.toLocaleString('en-US'," + OPT + ")}%</b>", 1),
    ("<b>%${q.toLocaleString('en-US'," + OPT + ")}</b>", "<b>${q.toLocaleString('en-US'," + OPT + ")}%</b>", 1),
    ("'LVEF '+n(v.ef)", "'LVEF '+n(v.ef)+'%'", 1),
    ("'LGE '+n(v.lge)", "'LGE '+n(v.lge)+'%'", 1),
    ("'RV FAC '+fmt(f)", "'RV FAC '+fmt(f)+'%'", 1),
    ("'%'+Math.round(zoom*100)", "Math.round(zoom*100)+'%'", 1),
    ("'%100'", "'100%'", 1),
    ("'2,1'", "'2.1'", 1), ("'3,5'", "'3.5'", 1), ("'1,8'", "'1.8'", 1),
    ('[data-mod="KMR"]', '[data-mod="CMR"]', 1),
    ("NEÜ Kardiyoloji  ·  Woo ve ark.", "NEU Cardiology  ·  Woo et al.", 1),
]:
    assert s.count(a) == n, (a, s.count(a))
    s = s.replace(a, b)
s, n = re.subn(r"(?<![\w.])s\. (?=['\"`$\d])", "p. ", s)
print("sayfa kısaltması:", n)
open(f, "w", encoding="utf8").write(s)

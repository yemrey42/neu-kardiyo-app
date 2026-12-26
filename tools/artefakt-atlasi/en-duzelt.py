"""İngilizce kopyaya sözlükle yapılamayan son düzeltmeler: yüzde işareti sona, arama öneki.
Kullanım: python3 -I tools/artefakt-atlasi/en-duzelt.py modul-en.html"""
import sys

f = sys.argv[1]
s = open(f, encoding="utf8").read()
for a, b in [
    ("'%'+Math.round(v.z*100)", "Math.round(v.z*100)+'%'"),
    (r"replace(/^sekil\s+/,'')", r"replace(/^fig(ure|\.)?\s+(?=\d)/,'')"),
]:
    assert s.count(a) == 1, (a, s.count(a))
    s = s.replace(a, b)
open(f, "w", encoding="utf8").write(s)

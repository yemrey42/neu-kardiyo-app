"""İngilizce kopyaya sözlükle yapılamayan son düzeltmeler.
Kullanım: python3 -I tools/sag-kalp/en-duzelt.py modul-en.html"""
import sys

f = sys.argv[1]
s = open(f, encoding="utf8").read()
for a, b in [
    # "Orta" ölçüm adında "Mid", derecelendirmede "Moderate"
    ("grades=['Normal','Mild','Mid','Severe']", "grades=['Normal','Mild','Moderate','Severe']"),
    (".toLocaleUpperCase('tr')", ".toLocaleUpperCase('en')"),
]:
    assert s.count(a) == 1, (a, s.count(a))
    s = s.replace(a, b)
open(f, "w", encoding="utf8").write(s)

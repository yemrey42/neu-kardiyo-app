"""EN simülatör dosyalarına son düzeltmeler: ondalık nokta ve yüzde işareti sona.
Kullanım: python3 tools/simulasyon/post.py web/public/simulasyon/hemodinami-en.html ..."""
import re, sys
PCT = re.compile(r"(['\"])([^'\"\n]*?)%\1\+(nice|f)\(((?:[^()]|\([^()]*\))*)\)")
for f in sys.argv[1:]:
    s = open(f, encoding="utf8").read()
    s = s.replace(".replace('.',',')", "")
    s = s.replace(">2,2</text>", ">2.2</text>").replace("ESC/ERS 2022 · 7. WSPH 2024", "ESC/ERS 2022 · 7th WSPH 2024")
    s = s.replace("'; LVEF %'+v('oEF')", "'; LVEF '+v('oEF')+'%'")
    s, n = PCT.subn(lambda m: f"{m[1]}{m[2]}{m[1]}+{m[3]}({m[4]})+'%'", s)
    open(f, "w", encoding="utf8").write(s)
    print(f, "yüzde:", n)

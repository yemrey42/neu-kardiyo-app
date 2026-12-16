import sys
for p in sys.argv[1:]:
    s=open(p,encoding='utf-8').read()
    n0=s.count(".replace('.',',')")
    s=s.replace(".replace('.',',')",".replace(',','.')")
    s=s.replace(r"const values = /(\d+(?:,\d+)?(?:–\d+)? (?:mm|cm\/sn|cm|atım|kare))/g;",r"const values = /(\d+(?:[.,]\d+)?(?:–\d+(?:[.,]\d+)?)? (?:mm|cm\/s|cm|beats?|frames?))/g;")
    s=s.replace('content:"Kesit yükleniyor…"','content:"Loading cut…"').replace('content:"Görüntü yüklenemedi. Başka bir açı seçin.','content:"Image could not be loaded. Choose another angle.')
    if 'index' in p: s=s.replace("const page='apps/NEU-'","const page='apps/en/NEU-'")
    open(p,'w',encoding='utf-8').write(s);print(p,n0)

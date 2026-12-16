import json,base64,os,sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read();i=s.find('const embedded=')
o,end=json.JSONDecoder().raw_decode(s,i+15)
tiles={k:v for k,v in o.items() if k.startswith('tiles/')}
for k,v in o.items():
    if k.startswith('tiles/'):continue
    p=os.path.join(dst,k);os.makedirs(os.path.dirname(p),exist_ok=True)
    open(p,'wb').write(base64.b64decode(v))
sk=s[:i]+'const embedded=null;\nconst tiles='+json.dumps(tiles)+s[end:]
n=sk.count("embedded['tiles/'");assert n==1,n
sk=sk.replace("embedded['tiles/'","tiles['tiles/'")
open(os.path.join(dst,'index.html'),'w',encoding='utf-8').write(sk)

// Usage: node extract.js out.json files...
const acorn=require(process.env.ACORN||'acorn');
const fs=require('fs');const [out,...files]=process.argv.slice(2);
const segs=new Map();
const isText=s=>/[A-Za-zçğıöşüÇĞİÖŞÜ]{2}/.test(s)&&!/^\s*$/.test(s);
function add(t,kind,f){t=t;if(!isText(t))return;const k=t;if(!segs.has(k))segs.set(k,{t,kinds:new Set(),files:new Set()});segs.get(k).kinds.add(kind);segs.get(k).files.add(f)}
function scanJS(code,f){let ast;try{ast=acorn.parse(code,{ecmaVersion:'latest',sourceType:'script'})}catch(e){try{ast=acorn.parse(code,{ecmaVersion:'latest',sourceType:'module'})}catch(e2){console.error('PARSE FAIL',f,e2.message);return}}
 (function rec(n){if(!n||typeof n.type!=='string')return;
  if(n.type==='Literal'&&typeof n.value==='string')add(n.value,'js',f);
  if(n.type==='TemplateElement')add(n.value.cooked??n.value.raw,'tpl',f);
  for(const k in n){const v=n[k];if(Array.isArray(v))v.forEach(rec);else if(v&&typeof v==='object'&&typeof v.type==='string')rec(v)}})(ast)}
for(const f of files){const s=fs.readFileSync(f,'utf8');const name=f.split('/').pop();
 const re=/<(script|style)\b[^>]*>([\s\S]*?)<\/\1>/gi;let last=0,m;const html=[];
 while(m=re.exec(s)){html.push(s.slice(last,m.index));if(m[1].toLowerCase()==='script'&&!/type=["'](?!text\/javascript|module)/.test(m[0].slice(0,80)))scanJS(m[2],name);last=re.lastIndex}
 html.push(s.slice(last));
 for(const h of html){
  for(const t of h.replace(/<!--[\s\S]*?-->/g,'').split(/<[^>]*>/))add(t.trim(),'html',name);
  for(const a of h.matchAll(/\b(aria-label|title|placeholder|alt|data-tip|data-label|content)="([^"]*)"/g))add(a[2],'attr',name)}}
const arr=[...segs.values()].map(x=>({t:x.t,k:[...x.kinds].join(','),f:[...x.files].map(n=>n.replace('NEU-','').replace('.html','')).join(',')}));
fs.writeFileSync(out,JSON.stringify(arr,null,0));console.log(arr.length, arr.reduce((a,x)=>a+x.t.length,0));

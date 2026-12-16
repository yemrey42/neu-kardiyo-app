// node apply.js dict.json in out [--index]
const acorn=require(process.env.ACORN||'acorn');const fs=require('fs');
const [dictF,inF,outF,flag]=process.argv.slice(2);const D=JSON.parse(fs.readFileSync(dictF,'utf8'));
const s=fs.readFileSync(inF,'utf8');const used=new Set();
const SKIPKEYS=new Set(['file','slug']);
function enc(str,q){let o=str.split('\\').join('\\\\').split('\n').join('\\n').split('\r').join('\\r').split(String.fromCharCode(0x2028)).join('\\u2028').split(String.fromCharCode(0x2029)).join('\\u2029');return q+o.split(q).join('\\'+q)+q}
function encTpl(str){return str.replace(/\\/g,'\\\\').replace(/`/g,'\\`').replace(/\$\{/g,'\\${')}
function doJS(code){let ast;try{ast=acorn.parse(code,{ecmaVersion:'latest',sourceType:'script'})}catch(e){ast=acorn.parse(code,{ecmaVersion:'latest',sourceType:'module'})}
 const reps=[];
 (function rec(n,parent){if(!n||typeof n.type!=='string')return;
  if(n.type==='Literal'&&typeof n.value==='string'&&Object.hasOwn(D,n.value)){
    let skip=false;
    if(parent&&parent.type==='Property'){if(parent.key===n&&!parent.computed)skip=true;const kn=parent.key&&(parent.key.name||parent.key.value);if(parent.value===n&&SKIPKEYS.has(kn))skip=true}
    if(parent&&(parent.type==='ImportDeclaration'))skip=true;
    if(!skip){reps.push([n.start,n.end,enc(D[n.value],n.raw[0])]);used.add(n.value)}}
  if(n.type==='TemplateElement'){const v=n.value.cooked;if(v!=null&&Object.hasOwn(D,v)){reps.push([n.start,n.end,encTpl(D[v])]);used.add(v)}}
  for(const k in n){if(k==='parent')continue;const v=n[k];if(Array.isArray(v))v.forEach(c=>rec(c,n));else if(v&&typeof v==='object'&&typeof v.type==='string')rec(v,n)}})(ast,null);
 reps.sort((a,b)=>b[0]-a[0]);let c=code;for(const [a,b,r] of reps)c=c.slice(0,a)+r+c.slice(b);return c}
function doHTML(h){
 // attributes
 h=h.replace(/\b(aria-label|title|placeholder|alt|content)="([^"]*)"/g,(m,a,v)=>{if(Object.hasOwn(D,v)){used.add(v);return a+'="'+D[v].replace(/"/g,'&quot;')+'"'}return m});
 // text nodes
 return h.replace(/>([^<>]+)</g,(m,t)=>{const core=t.trim();if(core&&Object.hasOwn(D,core)){used.add(core);return '>'+t.replace(core,D[core])+'<'}return m});
}
const re=/<(script|style)\b[^>]*>([\s\S]*?)<\/\1>/gi;let out='',last=0,m;
while(m=re.exec(s)){out+=doHTML(s.slice(last,m.index));const open=m[0].slice(0,m[0].indexOf('>')+1);
 if(m[1].toLowerCase()==='script'&&!/type=["'](?!text\/javascript|module)/.test(open))out+=open+doJS(m[2])+'</script>';else out+=m[0];last=re.lastIndex}
out+=doHTML(s.slice(last));
out=out.replace(/<html lang="tr"/,'<html lang="en"').replace(/'tr-TR'/g,"'en-US'");
fs.writeFileSync(outF,out);console.log(inF,'replaced keys',used.size);

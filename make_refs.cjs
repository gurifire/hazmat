// 앱이 화면에 표시하는 조문·별표·서식 목록 → law-refs.json (법령 점검 범위)
const fs=require('fs'),vm=require('vm');
const el=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'':k==='querySelectorAll'?()=>[]:el,set:()=>true,apply:()=>el});
const ctx=vm.createContext({document:el,window:el,localStorage:el,location:{protocol:'file:'},console,Intl,setTimeout:()=>0,clearTimeout(){}});
for(const f of ['materials','lawbase','data','lawdata','lawtext','lawtext-law','deadline','criteria','needs','hints','penalty','mix','guide-text','guide-text2','guide','app'])vm.runInContext(fs.readFileSync(__dirname+'/src/'+f+'.js','utf8'),ctx);
const out=vm.runInContext(`(()=>{const s={},add=r=>String(r||'').split(';').filter(Boolean).forEach(v=>{const[k,...x]=v.split(':');if(!LAW[k]||LAW[k].fixed||LAW[k].link)return;refParts(x.join(':')).forEach(p=>{p=lawPart(p);if(p)(s[k]??=new Set()).add(p)})});
for(const t of TASKS){add(t.ref);t.items.forEach(i=>add(i.ref));for(const basis of ['2026-12-23','2027-03-01'])for(const fa of [{id:''},...FACILITIES])for(const q of ['50','10','500000','900000000']){const c={...makeCase(t.id),basis,facility:fa.id,samePlace:'yes',materials:[{mid:'31',d:'200',q}]};checklist(c).forEach(a=>add(a.ref));legalDuties(c).forEach(d=>add(d.ref));add(legalRefs(c,t))}}
DEADLINES.forEach(d=>add(d[2]));PROCESS.forEach(p=>{if(p.url)add('R:'+formPart(p.source))});add('N:제12조·제14조;L:제4조·제5조·제12조·제13조·제39조;E:제3조·별표 1;E:제23조;R:제5조;R:제25~27조·별표 2;B:제6조;C:제157조·제161조;M:제19조;ME:제19~21조;A:제21·22조');Object.values(LAW_BASE.values).forEach(v=>add(v.law+':'+v.part));
for(const v of VIOLATIONS){add(v.ref);for(const g of ['1','2','3'])checklist({...makeCase('enforce'),basis:'2027-03-01',disposition:v.kind,violation:v.k,degree:g}).forEach(a=>add(a.ref))}
for(const x of dutyGuide('2026-12-24'))add(x.r);FORMS.forEach(g=>g[2].forEach(([k,p])=>add(k+':'+p)));add('E:별표 5·별표 6;R:제41~43조');const n=p=>p.replace(/\\d+/g,d=>d.padStart(4,'0'));return JSON.stringify(Object.fromEntries(Object.entries(s).map(([k,v])=>[k,[...v].sort((a,b)=>n(a)<n(b)?-1:1)])))})()`,ctx);
fs.writeFileSync(__dirname+'/law-refs.json',out);console.log(Object.entries(JSON.parse(out)).map(([k,v])=>k+v.length).join(' '));

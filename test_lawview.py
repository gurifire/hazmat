"""앱에 나오는 모든 근거 링크를 휴대폰·PC 크기에서 열어, 앱 안에서 그 법령이 열리고 적힌 부·항·호·목이 화면에 보이게 표시되는지 전수 검사한다. 사용: python3 test_lawview.py"""
import re
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent;url=next(root.glob('위험물어봐_V*.html')).as_uri();bad=[];n=0
ALL=r'''()=>{const s=new Set(),add=r=>{const d=document.createElement('div');d.innerHTML=refs(r);d.querySelectorAll('.ref').forEach(e=>s.add(e.dataset.law?e.dataset.law+'|'+e.dataset.part:'밖|'+e.textContent+'|'+e.href))};
for(const basis of ['2026-12-24','2027-03-01'])for(const t of TASKS)for(const fa of ['',...FACILITIES.map(x=>x.id)])for(const q of ['50','4000','500000','900000000']){const c={...makeCase(t.id),basis,facility:fa,samePlace:'yes',buried:'yes',materials:[{mid:'31',d:'200',q,confirm:true}]};allItems(c).forEach(a=>add(a.ref));for(const pm of t.id==='inspection'?['none','exempt']:[]){const z={...c,permitMode:pm,facility:pm==='none'?'':fa};allItems(z).forEach(a=>add(a.ref));add(legalRefs(z,t))}legalDuties(c).forEach(d=>add(d.ref));add(legalRefs(c,t))}
for(const v of VIOLATIONS)for(const g of ['','1','2','3','4']){const c={...makeCase('enforce'),basis:'2027-03-01',disposition:v.kind,violation:v.k,degree:g,facility:'10',manualRatio:'250'};checklist(c).forEach(a=>add(a.ref));add(legalRefs(c,T('enforce')))}
for(const basis of ['2026-12-28','2027-03-01'])for(const [pl] of MINOR_PLACES)for(const bu of ['old','new'])for(const [mid,d,q] of [['34','1000','500'],['39','10000','5000'],['19','10','4'],['34','1000','5000']]){const c={...makeCase('minor'),basis,minorPlace:pl,minorBuilt:bu,minorWork:MINOR_WORKS.map(x=>x[0]).join(','),samePlace:'yes',materials:[{mid,d,q,confirm:true},...(mid==='19'?[{mid:'18',d:'1000',q:'10',confirm:true}]:[])]};[...checklist(c),...allItems({...c,task:'inspection',inspectV:2,permitMode:'minor'})].forEach(a=>add(a.ref))}
Object.values(NEXT_STEPS).flat().forEach(x=>add(x[1]));DEADLINES.forEach(d=>add(d[2]));dutyGuide('2026-12-24').forEach(x=>add(x.r));
for(const v of ['home','tools','guide','enforce','sources','calc']){state.view=v;render();document.querySelectorAll('main [data-law]').forEach(e=>s.add(e.dataset.law+'|'+e.dataset.part))}
return [...s]}'''
OPEN=r"""([k,a])=>{openLawText(k,a,'');const d=$('#lawDialog'),s=$('#lawScroll'),h=d.querySelector('tr.hit,.hitp,.hitr,.hit'),b=s?.getBoundingClientRect(),q=h?.getBoundingClientRect(),c=d.querySelector('.lawhead-act a').getBoundingClientRect();
const o={open:d.open,title:d.querySelector('h2').innerText.replace(/\s/g,''),text:s.innerText.length>20,hit:h?q.top>=b.top-4&&q.top<b.bottom-10:null,wide:s.scrollWidth>s.clientWidth+1,link:c.right<=innerWidth&&/^https:\/\/www\.law\.go\.kr\//.test(d.querySelector('.lawhead-act a').href)};d.close();return o}"""
with sync_playwright() as p:
    b=p.chromium.launch()
    for name,w,h in (('휴대폰',360,780),('PC',1366,768),('낮은 PC 창',1100,560)):
        g=b.new_page(viewport={'width':w,'height':h});g.route('https://**',lambda r:r.abort());g.goto(url);g.wait_for_timeout(300)
        for x in g.evaluate(ALL):
            n+=1
            if x.startswith('밖'):
                if not re.match(r'밖\|서식',x):bad.append((name,'앱 밖으로 나가는 근거',x))
                continue
            k,a=x.split('|');r=g.evaluate(OPEN,[k,a]);no=re.match(r'별표 \d+(?:의\d+)?|제\d+조(?:의\d+)?|부칙',a)
            spot=re.search(r'[항호목]$|[ⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩ]',a)
            if not(r['open'] and r['text'] and r['link'] and not r['wide'] and no and r['title'].startswith(no[0].replace(' ',''))) or r['hit'] is False or spot and r['hit'] is None:bad.append((name,x,r))
        g.close()
for x in bad[:40]:print(x)
print(f'{n-len(bad)} / {n}');raise SystemExit(bool(bad))

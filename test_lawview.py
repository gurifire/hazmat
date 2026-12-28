"""앱에 나오는 모든 조문 링크를 휴대폰·PC 화면에서 실제로 눌러, 해당 항·호 위치로 열리고 그 항·호가 끊김 없는 한 덩어리로 표시되는지 전수 검사한다."""
import json,re,sys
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
with sync_playwright() as p:
    b=p.chromium.launch()
    for name,kw in (('휴대폰',dict(p.devices['Galaxy S9+'])),('PC',dict(viewport={'width':1366,'height':768})),('낮은 PC 창',dict(viewport={'width':1100,'height':560}))):
        c=b.new_context(**kw);g=c.new_page();g.route('https://**',lambda r:r.abort());g.goto(url);g.wait_for_timeout(300);L=g.evaluate(ALL)
        out=[x for x in L if x.startswith('밖')];inn=[x for x in L if not x.startswith('밖')]
        for x in out:
            n+=1
            if not re.search(r'별표|서식|부칙',x.split('|')[1]):bad.append((name,'앱 밖으로 나가는 조문',x))
        for x in inn:
            k,part=x.split('|')
            g.evaluate("([k,p])=>{const m=document.querySelector('#main');m.innerHTML=refs(k+':'+p);window._w=[...m.querySelectorAll('.ref')].find(e=>e.dataset.part===p)||m.querySelector('.ref')}",[k,part])
            el=g.locator('#main .ref').first;el.tap() if name=='휴대폰' else el.click()
            r=g.evaluate("""()=>{const d=$('#lawDialog'),h=d.querySelector('h2').getBoundingClientRect(),s=$('#lawScroll'),b=s.getBoundingClientRect(),t=[...d.querySelectorAll('.hit')],a=t[0]?.getBoundingClientRect(),f=d.querySelector('.lawfoot a').getBoundingClientRect();return {open:d.open,title:d.querySelector('h2').textContent,h:h.top>=0&&h.bottom<=innerHeight&&h.right<=innerWidth,f:f.bottom<=innerHeight,first:t[0]?.textContent||'',blocks:t.length,top:a?a.top-b.top:null,vis:a?a.top>=b.top&&a.top<b.bottom-20:null,end:s.scrollTop+s.clientHeight>=s.scrollHeight-2,wide:s.scrollWidth<=s.clientWidth+1,y:s.scrollTop,whole:a?a.top>=b.top&&a.bottom<=b.bottom+1:null,spot:d.querySelector('.lawspot')?.textContent||''}}""")
            # 해당 항·호가 첫 화면에 다 보이거나, 맨 위에 와 있거나, 조문 끝이라 더 내릴 수 없어야 한다.
            place=r['y']==0 and r['whole'] or r['top'] is not None and 0<=r['top']<=40 or r['end'] and r['vis']
            if part.startswith('별표'):
                n+=1;q=g.evaluate("""()=>{const d=$('#lawDialog'),b=$('#lawScroll').getBoundingClientRect(),h=[...d.querySelectorAll('.hit')],a=h[0]?.getBoundingClientRect();return {head:d.querySelector('h2').textContent,top:a?Math.round(a.top-b.top):null,blocks:h.length,first:h[0]?.textContent.trim().slice(0,12)||'',spot:d.querySelector('.lawspot')?.textContent||'',end:$('#lawScroll').scrollTop+$('#lawScroll').clientHeight>=$('#lawScroll').scrollHeight-2,wide:$('#lawScroll').scrollWidth<=$('#lawScroll').clientWidth+1}}""")
                m=re.match(r'별표 (\d+)\s*([ⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩ]+(?:의\d)?)?(?:제(\d+)[\d·~]*호)?(?:([가-하])(?:·[가-하])*목)?$',part);ok=bool(m) and r['open'] and q['head'].startswith('별표 '+m.group(1)+' ') and q['wide']
                if ok and (m.group(2) or m.group(3)):
                    want=(m.group(4) or m.group(3) or m.group(2))+'.';ok=q['blocks']>=1 and q['first'].startswith(want) and q['spot']!='' and (0<=q['top']<=40 or q['end'])
                if not ok:bad.append((name,k,part,q))
                g.click('#lawDialog [data-action=law-text-close]');continue
            if part.startswith('부칙'):
                n+=1;want=re.search(r'제\d+조',part);ok=r['open'] and r['title'].startswith('부칙') and (place if want else r['y']==0) and r['h'] and r['f'] and r['wide'] and (r['first'].startswith(want.group(0)) and r['blocks']==1 if want else not r['first'])
                if not ok:bad.append((name,k,part,r))
                g.click('#lawDialog [data-action=law-text-close]');continue
            n+=1;art=re.match(r'제\d+조(?:의\d+)?',part).group(0);rest=part[len(art):];ok=r['open'] and r['title'].startswith(art) and not r['title'][len(art):].startswith('의') and r['h'] and r['f'] and r['wide']
            if re.search('[항호]',rest):
                ho=re.search(r'제(\d+)[\d·~]*호(의\d+)?',rest);ha=re.search(r'제(\d+)[\d·~]*항',rest)
                want=(ho.group(1)+(ho.group(2) or '')+'.') if ho else '①②③④⑤⑥⑦⑧⑨⑩'[int(ha.group(1))-1]
                # 이어진 항·호는 한 덩어리, 떨어진 항·호는 각각 한 덩어리
                nums=[int(x) for v in re.search(r'제([\d·~]+)'+('호' if ho else '항'),rest).group(1).split('·') for x in ([v] if '~' not in v else range(int(v.split('~')[0]),int(v.split('~')[1])+1))]
                groups=1+sum(b-a>1 for a,b in zip(nums,nums[1:]))
                ok=ok and r['first'].startswith(want) and place and r['spot']==rest and r['blocks']==groups
            else:ok=ok and r['y']==0 and not r['first']
            if not ok:bad.append((name,k,part,r))
            g.click('#lawDialog [data-action=law-text-close]')
        print(name,'앱 안',len(inn),'/ 별표·서식(밖)',len(out));c.close()
    b.close()
for x in bad[:40]:print('FAIL',x)
print(f'{n-len(bad)} / {n}');sys.exit(bool(bad))

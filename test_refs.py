"""화면에 나오는 모든 내용의 근거 조문이 맞는지 원문과 대조한다.
1) 앱 안에서 여는 조문(src/lawtext.js)이 law_snapshots와 같은지  2) 근거로 단 조문이 실제로 있는지
3) 설명의 숫자·서식 번호가 그 근거 조문에 있는지  4) 핵심 용어가 그 근거 조문에 있는지"""
import json,re,subprocess
from pathlib import Path
root=Path(__file__).resolve().parent;S={p.name.split('-')[0]:json.loads(p.read_text()) for p in (root/'law_snapshots').glob('*.json')}
bad=[];ok=0
def need(c,m):
    global ok
    if c:ok+=1
    else:bad.append(m)
norm=lambda s:re.sub(r'[\s,·ㆍ]','',s)
JS=r'''
const fs=require('fs'),vm=require('vm');const el=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'':k==='querySelectorAll'?()=>[]:el,set:()=>true,apply:()=>el});
const ctx=vm.createContext({document:el,window:el,localStorage:el,location:{protocol:'file:'},console,Intl,setTimeout:()=>0,clearTimeout(){}});
const files=fs.readFileSync(process.argv[1]+'/make_refs.cjs','utf8').match(/for\(const f of (\[[^\]]+\])/)[1];
for(const f of eval(files))vm.runInContext(fs.readFileSync(process.argv[1]+'/src/'+f+'.js','utf8'),ctx);
console.log(vm.runInContext(`(()=>{const M=new Map(),put=(w,t,r,h)=>{if(!r)return;const k=t+'|'+r;let e=M.get(k);if(!e)M.set(k,e={w,t,r,p:r.split(';').filter(Boolean).flatMap(v=>{const [k,...q]=v.split(':');return LAW[k]?refParts(q.join(':')).map(p=>[k,p.startsWith('부칙')?'부칙':lawPart(p)||p]):[['?',v]]}),h:[]});if(h&&!e.h.includes(h))e.h.push(h)};
for(const basis of ['2026-12-24','2027-03-01'])for(const t of TASKS)for(const fa of ['',...FACILITIES.map(x=>x.id)])for(const [mid,d,q] of [['31','200','50'],['31','200','4000'],['31','200','40000'],['31','200','500000'],['34','1000','900000000'],['32','400','4000']])for(const buried of ['','yes']){
 const c={...makeCase(t.id),basis,facility:fa,samePlace:'yes',buried,materials:[{mid,d,q,confirm:true}]};allItems(c).forEach(a=>put('체크 '+t.id,a.title,a.ref,a.hint));for(const pm of t.id==='inspection'?['none','exempt']:[]){const z={...c,permitMode:pm,facility:pm==='none'?'':fa};allItems(z).forEach(a=>put('체크 '+pm,a.title,a.ref,a.hint));put('업무 '+pm,t.name,legalRefs(z,t),'')}if(fa)legalDuties(c).forEach(x=>put('의무',x.name,x.ref,x.why));if(fa&&TASK_DUTY[t.id])taskDutyRows(c).forEach(x=>put('시설 '+t.id,x.name,x.ref,x.why));put('업무',t.name,legalRefs(c,t),'')}
for(const basis of ['2026-12-24','2027-03-01'])for(const t of MIX_TASKS)for(const fa of FACILITIES.map(x=>x.id))for(const l of [[['6','300','30000'],['51','300','3000']],[['31','200','40000'],['34','1000','100000']],[['31','200','4000000'],['23','20','900'],['19','10','50'],['40','10','455']],[['18','1000','1000'],['33','400','400000'],['6','300','300']],[['51','300','3000000'],['53','300','3000']]]){const c={...makeCase(t),basis,facility:fa,samePlace:'yes',materials:l.map(([mid,d,q])=>({mid,d,q,confirm:true}))};mixCheck(c).forEach(a=>put('혼합 '+fa,a.h.t,a.rx,a.h.h))}
for(const basis of ['2026-12-28','2027-03-01'])for(const [pl] of MINOR_PLACES)for(const bu of ['old','new'])for(const [mid,d,q] of [['34','1000','500'],['34','1000','100'],['39','10000','5000'],['39','10000','500'],['23','20','10'],['19','10','1'],['18','1000','400'],['34','1000','5000']]){const c={...makeCase('minor'),basis,minorPlace:pl,minorBuilt:bu,minorTank:'800',minorWork:MINOR_WORKS.map(x=>x[0]).join(','),samePlace:'yes',materials:[{mid,d,q,confirm:true},...(mid==='18'?[{mid:'34',d:'1000',q:'300',confirm:true}]:[])]};[...checklist(c),...allItems({...c,task:'inspection',inspectV:2,permitMode:'minor'})].forEach(a=>put('소량 '+pl,a.title,a.ref,a.hint))}
for(const v of VIOLATIONS)for(const g of ['','1','2','3','4']){const c={...makeCase('enforce'),basis:'2027-03-01',disposition:v.kind,violation:v.k,degree:g,facility:'10',manualRatio:'250',due:'2026-12-30'};checklist(c).forEach(a=>put('절차 '+v.kind,a.title,a.ref,a.hint))}
for(const [k,l] of Object.entries(NEXT_STEPS))l.forEach(([t,r])=>put('다음 '+k,t,r,t));
DEADLINES.forEach((d,i)=>put('기한',d[0],d[2],filingText(i)));
return JSON.stringify({pairs:[...M.values()],text:LAW_TEXT})})()`,ctx))'''
D=json.loads(subprocess.check_output(['node','-e',JS,str(root)],text=True))
for k in ('Q','QE','J'):S[k]={a:{'x':re.sub(r'\s','',t)} for a,t in D['text'][k].items()}   # 자동 점검 대상이 아니어서 앱에 넣은 원문으로 대조
S['N']['부칙']={'x':re.sub(r'[\s"“”]','',D['text']['N']['부칙'])}   # 부칙은 law_snapshots에 없어 ordinance-kr 원문을 그대로 쓴다
flat=lambda s:re.sub(r'[\s"\'“”‘’]','',s).replace('ㆍ','·')
# 별표: 글자가 원문과 같은지 대조한다. 원문 자료에서 '?'로 깨진 기호(가운뎃점·Ⅺ·Ⅻ)와 표에서 밀린 '이하'의 자리만 다르다.
from collections import Counter
canon=lambda s:re.sub(r'\s|[?·]|ⅩⅠ(?![ⅠⅤ])|ⅩⅡ(?!Ⅰ)|Ⅺ|Ⅻ','',s)
def annex(k,a,t):
    src=S[k][a]['x'];src=src[:min([i for i in (src.find('■',3),src.find('[부표')) if i>0] or [len(src)])];src=canon(re.sub(r'^■.*?\[별표\d+\]','',src));L=[l for l in t.split('\n') if not l.startswith('(표) 부표는')];L[0]=re.sub(r'^별표 \d+ ','',L[0]);at=0
    need(Counter(src)==Counter(canon(''.join(re.sub(r'^\(표\) ','',l) for l in L))),f'별표 글자 {k} {a}')
    for l in L:
        if l.startswith('(표)'):continue
        i=src.find(canon(l),at);need(i>=0,f'별표 줄 {k} {a} {l[:40]}');at=max(at,i)
for k,arts in D['text'].items():
    for a,t in arts.items():
        if a.startswith('별표'):annex(k,a,t);continue
        body=''.join(l for l in t.split('\n') if not l.startswith('(표)'));need(flat(body)==flat(S[k][a]['x']),f'앱 안 조문 {k} {a}')
        tb=''.join(l[3:] for l in t.split('\n') if l.startswith('(표)'))
        if tb:need(re.sub(r'\s','',tb)==S[k][a+' 표']['x'],f'앱 안 표 {k} {a}')
# 입력값으로 계산한 숫자(원문에 없는 것이 정상)
CALC=re.compile(r'마른모래 300L 이상이나|팽창진주암 480L 이상|변경 후 [\d,.]+배|합산 [\d,.]+배|^[\d,.]+배:|현재 [\d,.]+배로|입력한 배수 [\d,.]+배|제4류 [\d,.]+배:|제4류 배수 [\d,.]+배|이 건은 [\d,.]+배라|입력 용량 기준 [\d,]+ L|용량 [\d,]+ ?L|[\d,]+원|→ \d+일|\(\d+일 → \d+일\)|24만 L 이상 지상탱크|[가-힣) ][\d,.]+배: |^[\d]+번 장소|\d+구역|옆 탱크 방향 공지 [\d,.]+m|합산 [\d,.]+배: |허가수량 기준: [\d,.]+배|× \d+일|\d+일 → |→ [\d,.]+만원|\d{4}\. \d+\. \d+\.')
KEY=['소방민원정보시스템','청문','의견제출','이의제기','자진 납부','가산금','송치','형사입건','행정심판','양벌','합의서','수리 사실','증거','과징금','재차','공휴일','대리자','가사용','구조안전점검','기술검토','중복','상호응원','교육','소화기','방화벽','안전관리책임자','일지']
ALIAS={'이의제기':['이의제기'],'자진 납부':['자진'],'양벌':['그행위자를벌하는외','행위자를벌하는외'],'증거':['출입','검사'],'행정심판':['행정심판'],'재차':['재차'],'송치':['송치'],'기술검토':['기술검토','기술원의검토'],'중복':['중복'],'구조안전점검':['구조안전점검','특정·준특정','정기점검'],'합의서':['합의서']}
for x in D['pairs']:
    txt=''
    for k,p in x['p']:
        v=S.get(k,{}).get(p);need(v is not None,f"없는 조문 {k}:{p} ← {x['t']}")
        if v:txt+=norm((v.get('t') or '')+v['x']+S[k].get(p+' 표',{}).get('x',''))
    for h in x['h']:
        for l in h.split('\n'):
            # 다른 처분·벌칙을 옮겨 적은 줄은 그 위반의 근거 조문(test_guide.py)에서 대조한다
            if '경기도 청문실시에 관한 조례' in l:continue # 앱에 원문이 없는 조례. 2023. 6. 5. 경기도보로 확인(제4조, 20일)
            m=CALC.sub(' ',l)
            for n,u in re.findall(r'(?<![\d.])(\d[\d,.]*)\s*(개소|개월|천만원|만원|만 L|배|mm|cm|kPa|km|m|L|일|년|단위|시간|㎡|%|℃|분|명)(?![A-Za-z])',m):
                n=n.replace(',','').rstrip('.');f=float(n);alt=[n]
                if f>=1000 and f%1000==0:alt+=[f'{int(f//1000)}천']
                if f>=10000 and f%10000==0:alt+=[f'{int(f//10000)}만']
                if f==1500:alt+=['1천500']
                if u=='만 L':alt=[n+'만']
                U={'m':'(?:m(?!m)|미터|M)','mm':'(?:mm|㎜|밀리미터)','cm':'(?:cm|㎝|센티미터)','km':'(?:km|㎞|킬로미터)','L':'(?:L|ℓ|ℓ|리터|l)','만 L':'(?:L|ℓ|리터|l)','kPa':'(?:kPa|㎪|킬로파스칼)','㎡':'(?:㎡|제곱미터)','%':'(?:%|퍼센트)','℃':'(?:℃|도)','분':'분','년':'년'}.get(u,re.escape(u.replace('천만원','')))
                strict=len(n.replace('.',''))<=2 and u not in('만원','mm','명','배')
                need(any(a in txt for a in alt) if not strict else any(re.search(r'(?<![\d.])'+re.escape(a)+r'(?:\([^)]*\))?'+U,txt) for a in alt),f"숫자 {n}{u} | {x['w']} | {x['t']} | {x['r']} | {l[:90]}")
            for a in re.findall(r'별지 제\d+호(?:의\d+)?서식|별표 \d+(?:의\d+)?',m):
                hit=norm(a) in txt or any(k in 'LER' and p==a for k,p in x['p']) or a.startswith('별지') and re.search(r'제\d+호(?:의\d+)?서식내지',txt);need(hit,f"{a} | {x['w']} | {x['t']} | {x['r']} | {l[:90]}")
            for w in KEY:
                if w in l:need(any(norm(a) in txt for a in ALIAS.get(w,[w])),f"용어 '{w}' | {x['w']} | {x['t']} | {x['r']} | {l[:110]}")
# 「법령 찾기」 원문(src/lawtext-more.js): 조문은 law_snapshots와 글자가 같고, 별표의 글과 표는 받은 원문의 글자를 빠뜨리거나 더하지 않아야 한다
import html as H
more=(root/'src/lawtext-more.js').read_text();MORE=json.loads(re.search(r'^const LAW_MORE=(.*);$',more,re.M).group(1))
FU={p.name.split('-')[0]:json.loads(p.read_text()) for p in (root/'law_snapshots/full').glob('*.json')};BASE=(lambda s:json.loads(s[s.index('{'):s.rindex('}')+1]))((root/'src/lawbase.js').read_text())['dates'];BASE['O']='2024-03-20'
for p in (root/'law_snapshots/full').glob('*.json'):
    k,ef=p.stem.split('-',1);need(ef==BASE[k],f'찾기 원문의 시행일 {p.name}. make_lawmore.py를 다시 실행')
SN={p.name:json.loads(p.read_text()) for p in (root/'law_snapshots').glob('*.json')}
cut=lambda s:re.sub(r'\[[^\]]*\]|<[^>]*>|〈[^〉]*〉','',s);bare=lambda s:re.sub(r'[^가-힣A-Za-z0-9]','',s)
for k,d in MORE.items():
    base=next(v for n,v in SN.items() if n.startswith(k+'-'+BASE[k]))
    for a,t in d.items():
        for l in t.split('\n'):
            if l[:1]!='⊞':continue
            T=json.loads(l[1:]);W=sum(c[1] for c in T[0]);occ=[0]*(len(T)+99)
            for i,r in enumerate(T):
                for c in r:
                    for j in range(c[2]):occ[i+j]+=c[1]
            need(all(o==W for o in occ[:len(T)]),f'찾기 표 모양 {k} {a}')
        if a.startswith('제'):need(bare(cut(t))==bare(cut(base[a]['x'])),f"찾기 조문 {k} {a}\n   {bare(cut(t))[:200]}\n   {bare(cut(base[a]['x']))[:200]}");continue
        b=a.replace(' 부표','');raw=H.unescape(H.unescape(FU[k][b]['x'][0]));raw=raw[raw.index('[부표'):] if a!=b else raw[:raw.index('[부표')] if a+' 부표' in d else raw;raw=re.sub(r'<(?:개정|신설|삭제|종전)[^>]*>|^\s*■[^│┃\n]*','',raw,flags=re.M);L=t.split('\n')[1:]
        got=''.join(''.join(c[0] for r in json.loads(l[1:]) for c in r) if l[0]=='⊞' else ''.join(json.loads(l[1:])['g']) if l[0]=='▦' else l for l in L);x,y=Counter(bare(raw)),Counter(bare(got.replace('²','2').replace('(원문에 그림으로 실린 식) D = 51.1 × ∛N','',k=='R' and a=='별표 4')))  # 원문 자료의 D2는 D²로 되살렸다
        need(not (x-y)-Counter(bare(FU[k][b]['t'])) and not y-x,f'찾기 별표 {k} {a} 더함 {dict(y-x)} 뺌 {dict((x-y)-Counter(bare(FU[k][b]["t"])))}')
# 소화설비 적응성 표: 원문 줄의 ○△ 차례와 되살린 표의 행이 같아야 한다
L=[l for l in FU['R']['별표 17']['x'][0].split('\n') if l.strip()];i=next(i for i,l in enumerate(L) if '대상물 구분' in l);j=next(n for n in range(i,len(L)) if '┗' in L[n])
raw=[[c.strip() for c in re.split('[│┃]',l)[-13:-1]] for l in L[i+6:j] if '─' not in l and re.search('[○△]',l)]
T=[json.loads(l[1:]) for l in MORE['R']['별표 17'].split('\n') if l.startswith('⊞') and '대상물 구분' in l][0];got=[[c[0] for c in r[-12:]] for r in T[3:]]
need(raw==got and len(got)>=20,f'적응성 표 {len(raw)} {len(got)}')
fit=re.findall(r"^\['(?:고정 소화설비|소화기|그 밖의 것)','([^']+)','([oa-]{12})'\]",(root/'src/guide-text2.js').read_text(),re.M)
need([f for _,f in fit]==[''.join({'○':'o','△':'a','':'-'}[c] for c in r) for r in got],f'맞는 소화설비 표 {len(fit)}')
KEY={'봉상강화액소화기':'강화액(굵은','무상강화액소화기':'강화액(안개','봉상수':'봉상수','무상수':'무상수','건조사':'마른모래','그 밖의 것':'그 밖의 것','인산염류':'분말(인산','탄산수소염류':'분말(탄산','옥내소화전':'옥내소화전','스프링클러':'스프링클러','물분무':'물분무','포소화':'포','불활성가스':'불활성가스','할로젠':'할로젠','이산화탄소':'이산화탄소','물통':'물통','팽창질석':'팽창질석'}
for r,(n,_) in zip(T[3:],fit):
    a=r[-13][0].replace('\n','');k=next((v for k,v in KEY.items() if a.startswith(k)),None);need(bool(k) and k in n,f'맞는 소화설비 이름 {a} {n}')
# 시행규칙 별표: 줄 안의 띄어쓰기와 따옴표는 받은 원문 그대로여야 한다(원문의 줄 끝과 깨진 기호 자리만 뺀다)
import make_lawmore as LM
def chop(s):
    c=[];g=[];x=''
    for ch in s:
        if ch.isspace():x='\n' if '\n' in (ch,x) else ' '
        else:c.append(ch);g.append(x);x=''
    return ''.join(c),g
for a,t in MORE['R'].items():
    if not a.startswith('별표'):continue
    B,sb=chop(LM.BOX.sub(' ',LM.clean(LM.romans(a.replace(' 부표',''),H.unescape(H.unescape(FU['R'][a.replace(' 부표','')]['x'][0]))))))
    for l in t.split('\n')[1:]:
        if l[:1] in '⊞▦':continue
        A,sa=chop(l);j=B.find(A);j>=0 or need('<' in B and any(x in l for x in ('개정','신설')) or False,f'별표 줄 {a} {l[:50]}')
        if j>=0:need(sum(1 for i in range(1,len(A)) if sb[j+i]!='\n' and bool(sb[j+i])!=bool(sa[i]))<=1,f'별표 띄어쓰기 {a} {l[:60]}')
seen=sorted(set(bad));print('\n'.join(seen));print(f'{ok} / {ok+len(bad)}');raise SystemExit(bool(bad))

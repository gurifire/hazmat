"""기준·서식 요약(src/guide-text*.js)을 law_snapshots의 시행규칙 원문과 대조한다.
1) 별표 4~16의 모든 부와 호가 요약에 있는지  2) 요약의 숫자가 원문에 있는지  3) 별표·서식 목록에 빠진 것이 없는지"""
import json,re
from pathlib import Path
root=Path(__file__).resolve().parent
R=json.loads(next((root/'law_snapshots').glob('R-*.json')).read_text());E=json.loads(next((root/'law_snapshots').glob('E-2*.json')).read_text())
T=''.join((root/'src'/f).read_text() for f in ('guide-text.js','guide-text2.js'))
ANNEX={'1':4,'2':5,'3':6,'4':7,'5':8,'6':9,'7':10,'8':11,'9':12,'10':13,'11':14,'12':15,'13':16}
bad=[];ok=0
def need(c,m):
    global ok
    if c:ok+=1
    else:bad.append(m)
def block(name):return re.search(name+r'=`\n(.*?)`',T,re.S).group(1)
G={};cur=part=None
for l in (block('GUIDE_TEXT')+block('GUIDE_TEXT2')).splitlines():
    if l[:1]=='@':cur=G.setdefault(l[1:],[])
    elif l[:1]=='=':k,t=l[1:].split('|',1);part=(k,t,{});cur.append(part)
    elif l.strip():
        k,t=l.split('|',1);need(k not in part[2],f'중복 {cur} {k}');part[2][k]=t
NUM={'Ⅰ':1,'Ⅱ':2,'Ⅲ':3,'Ⅳ':4,'Ⅴ':5,'Ⅵ':6,'Ⅶ':7,'Ⅷ':8,'Ⅸ':9,'Ⅹ':10,'Ⅺ':11,'Ⅻ':12}
ORDER=['Ⅰ','Ⅱ','Ⅲ','Ⅳ','Ⅴ','Ⅵ','Ⅶ','Ⅷ','Ⅸ','Ⅹ','Ⅹ의2','Ⅹ의3','Ⅹ의4','Ⅺ','Ⅻ','ⅩⅢ','ⅩⅣ','ⅩⅤ','ⅩⅥ']
def split(x):
    """원문을 부로 나눈다. 글꼴 문제로 Ⅺ·Ⅻ는 원문에 '?'로 들어 있다."""
    pos=0;out=[]
    for i,k in enumerate(ORDER):
        pat={'Ⅺ':r'\?\.(?=[가-힣])','Ⅻ':r'\?\.(?=[가-힣])'}.get(k,r'(?<![ⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩ])'+k+r'\.(?=[가-힣])(?!건축물등의제한등의|담또는벽의)')
        m=re.compile(pat).search(x,pos)
        if m:out.append((k,m.end()));pos=m.end()
    return [(k,x[s:(out[i+1][1] if i+1<len(out) else len(x))]) for i,(k,s) in enumerate(out)]
def items(t):
    n,pos=1,0
    while True:
        m=re.compile(r'(?<!\d)(?<!\d\.)'+str(n)+r'\.(?!\d)').search(t,pos)
        if not m:return n-1
        pos=m.end();n+=1
norm=lambda s:s.replace('ℓ','L').replace('리터','L').replace('㎜','mm').replace('㎝','cm').replace('㎞','km').replace('㎪','kPa').replace('KPa','kPa').replace('㎫','MPa').replace('㎏','kg').replace('킬로그램','kg').replace('％','%').replace('㎾','kW').replace(' ','').replace(',','')
def nums(s):return re.findall(r'\d+(?:\.\d+)?',norm(s))
def mine(s):return re.findall(r'\d+(?:\.\d+)?',norm(re.sub(r'(?<=\d),(?=\d{3})','',s).replace(',',';').replace(' ',';')))
def absent(vs,pool,txt):return [v for v in vs if v not in pool and not (len(v)>1 and v in txt)]  # 표는 칸이 붙어 있어 부분 문자열로 확인
own=lambda n:norm(R[f'별표 {n}']['x'])
for f,n in ANNEX.items():
    x=re.split(r'\[부표|■위험물안전관리법시행규칙\[부표',R[f'별표 {n}']['x'][40:])[0];parts=dict((p[0],p) for p in G[f] if p[0]!='부표')
    src=split(x) if f!='6' else [('',x)]
    need([k for k,_ in src]==[p[0] for p in G[f] if p[0]!='부표'],f'별표 {n} 부 목록 {[k for k,_ in src]} / {list(parts)}')
    for k,t in src:
        if k not in parts:continue
        c={(5,'Ⅱ'):4,(8,'Ⅰ'):18,(15,'Ⅱ'):12}.get((n,k)) or items(t); # 표 숫자와 호 번호가 붙은 3곳은 원문을 읽어 센 값
        have=[h for h in parts[k][2] if h.isdigit()]
        if have or c>1:need([str(i+1) for i in range(c)]==have,f'별표 {n} {k} 호 {c}개 / 요약 {have}')
    allx=set(nums(own(n)))
    for k,t,it in G[f]:
        for h,s in it.items():
            clean=re.sub(r'(별표|규칙 제|시행규칙) ?\d+|[ⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩⅪⅫ]-\d+(~\d+)?(·\d+(~\d+)?)*|제\d류|제\d(·\d)*류|제\d석유류|제1·2석유류|\d호|제\d종|60분 이상|30분 이상|60분|부표 \d','',s)
            refs=re.findall(r'별표 (\d+)',s);pool=allx|{v for r in refs for v in nums(own(r))}
            miss=absent(mine(clean),pool,own(n)+''.join(own(r) for r in refs))
            need(not miss,f'별표 {n} {k}-{h} 원문에 없는 숫자 {miss}')
F=norm(R['별표 17']['x']+R['제42조']['x']);pool=set(nums(F))|set(nums(own(15)))
cur='';FK={}
for l in block('FIRE_TEXT').splitlines():
    if l[:1]=='@':cur=l[1:];continue
    k,s=l.split('|',1);FK.setdefault(cur,[]).append(k)
    miss=absent(mine(re.sub(r'(별표|제)\s?\d+[류종조]?|제\d석유류|-\d+|1/5','',s)),pool,F);need(not miss,f'별표 17 @{cur} {k} 숫자 {miss}')
need(set(FK)=={*ANNEX,'0'},'소화 요약 시설 누락');[need('경보설비' in FK[f] and any('소화설비' in k for k in FK[f]),'소화 '+f) for f in ANNEX]
# 판정 화면의 위치·구조 요약 숫자
nb=(root/'src/needs.js').read_text();nb=nb[nb.index('const BUILD_1='):nb.index('function needsBlock')];b1,rest=nb.split('const NEEDS_BUILD=')
for f,txt in [('1',b1)]+re.findall(r"'(\d+)':(\[\[.*?\]\])",rest):
    n=ANNEX[f];x=own(n)+(own(6) if f in '4' else '');miss=absent(mine(re.sub(r'별표 \d+|제\d종|30분 이상','',txt)),set(nums(x)),x);need(not miss,f'구조 요약 {n} {miss}')
need(len(re.findall(r"'(\d+)':(?:\[\[|BUILD_1)",rest))==13,'구조 요약 시설 누락')
# 체크리스트 답: 수수료(별표 25)와 시설 기준 숫자
hs=(root/'src/hints.js').read_text();fee=own(25)
def kwon(n):
    m,r=divmod(n,10000);return (f'{m}만' if m else '')+(f'{r//1000}천' if r else '')+'원'
for n in {int(x) for l in re.findall(r'const FEE(?:_TANK)?=.*',hs) for x in re.findall(r',(\d{5,6})\]',l)}|{int(x) for x in re.findall(r'(?:cutFee|won)\((\d{5})\b',hs)}:need(kwon(n) in fee or (n==220000 and '22만' in fee) or (n==180000 and '18만' in fee) or (n==200000 and '20만' in fee),f'수수료 {n} {kwon(n)}')
hb=hs[hs.index('const FAC_HINTS='):hs.index('const USE_RULE=')]
for f,txt in re.findall(r"^'(\d+)':\[(.*?)\n?\](?=,\n'|\n\})",hb,re.S|re.M):
    x=''.join(own(k) for k in dict.fromkeys([ANNEX[f],4,6,7,8,18]))+(E['별표 2']['x'] if f=='8' else '')
    said=' '.join(re.findall(r"'((?:[^'\\]|\\.)*)'",txt))
    miss=absent(mine(re.sub(r'별표 \d+|제\d종|제\d류|제\d[^ ,]*석유류|\d+분 이상 방화문|60분 방화문|100만 L|50만 L|\d+만분의','',said)),set(nums(x)),x);need(not miss,f'체크리스트 답 {f} {miss}')
need(len(re.findall(r"^'(\d+)':\[",hb,re.M))==13,'체크리스트 답 시설 누락')
# 임시저장 기준: 종전·개정 경기도 조례 원문
OLD,NEW=[json.loads(next((root/'law_snapshots').glob(a)).read_text()) for a in ('O-*.json','N-*.json')];old,new=OLD['제11조']['x'],NEW['제10조']['x']
need(all(t in OLD['제11조 표']['x'] for t in ('50배이하3m','50배초과200배이하4m','200배초과5m')),'종전 조례 공지');need(all(t in new for t in ('50배이하3미터','50배초과200배이하4미터','200배초과5미터')),'개정 조례 공지')
for a,x in (('종전',old),('개정',new)):
    for t in ('공사장,수출입화물하역장소,보관창고업소','높이1.5미터','3단위이상의적응성','2개이상비치','100배이상을저장또는취급','30일을초과할수없다','감독자의직위'):need(t in x,f'{a} 조례 임시저장: {t}')
# 준용 관계가 원문에 있는지
for f,l in re.findall(r"'(\d+)':\[([\d,]+)\]",re.search(r'const ANNEX_USE=(.*)',(root/'src/guide.js').read_text()).group(1)):
    for n in l.split(','):need('별표'+n in R[f'별표 {ANNEX[f]}']['x'],f'준용 별표 {ANNEX[f]} → {n}')
# 별표·서식 모음에 모든 별표·서식이 있는지
fm=(root/'src/guide.js').read_text() if (root/'src/guide.js').exists() else ''
if fm:
    seen={(a,re.sub(r'\s+',' ',b)) for a,b in re.findall(r"\['([RE])','((?:별표|서식) \d+(?:의\d+)?)'",fm)}
    for a,D in (('R',R),('E',E)):
        for p in D:
            if p.startswith(('별표','서식')) and '삭제' not in D[p]['t']:need((a,p) in seen,f'목록에 없음 {a} {p}')
    for a,p in seen:need(p in (R if a=='R' else E),f'원문에 없음 {a} {p}')
print('\n'.join(bad));print(ok,'/',ok+len(bad));raise SystemExit(bool(bad))

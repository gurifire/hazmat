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
            # 하이드록실아민등 안전거리 식은 원문에 그림으로만 있다
            if (n,k,h)==(4,'Ⅻ','4') or (str(n),k,h)==('4','Ⅻ','4'):miss=[v for v in miss if str(v)!='51.1']
            need(not miss,f'별표 {n} {k}-{h} 원문에 없는 숫자 {miss}')
F=norm(R['별표 17']['x']+R['제42조']['x']);pool=set(nums(F))|set(nums(own(15)))
cur='';FK={}
for l in block('FIRE_TEXT').splitlines():
    if l[:1]=='@':cur=l[1:];continue
    k,s=l.split('|',1);FK.setdefault(cur,[]).append(k)
    miss=absent(mine(re.sub(r'(별표|제)\s?\d+[류종조]?|제\d석유류|-\d+|1/5','',s)),pool,F);need(not miss,f'별표 17 @{cur} {k} 숫자 {miss}')
need(set(FK)=={*ANNEX,'0'},'소화 요약 시설 누락');[need('경보설비' in FK[f] and any('소화난이도' in k for k in FK[f]),'소화 '+f) for f in ANNEX]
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
# 위반사항별 처분 기준: 규칙 별표 2, 영 별표 9, 법 제33~37조, 개정 조례 제14조, 규칙 별표 3의2
L=json.loads(next((root/'law_snapshots').glob('L-*.json')).read_text());pj=(root/'src/penalty.js').read_text()
t2=R['별표 2']['x'];t2=t2[t2.index('2.개별기준'):];part=dict(zip(('G1','G2','G3'),re.split(r'나\.안전관리대행기관에대한|다\.탱크시험자에대한',t2)))
for g_,no,steps in re.findall(r"^adm\('\w+',(G\d),'(\d)',.*?,\[([^\]]*)\]",pj,re.M):
    seg=part[g_].split(f'({no})',1)[1].split(f'({int(no)+1})',1)[0];days=sorted(re.findall(r'정지 (\d+)일',steps));src=re.sub(r'제\d+조(?:의\d+)?|제\d+[항호]|별표\d+|2회','',seg)
    need(days==sorted(re.findall(r'(\d+)일',src)),f'행정처분 {g_}({no}) {days}');need(('경고' in steps)==('경고' in seg),f'경고 {g_}({no})');need(re.search('취소',seg) is not None and '취소' in steps,f'취소 {g_}({no})')
t9=E['별표 9']['x'];t9=t9[t9.index('2.개별기준'):];mok='가나다라마바사아자차카타파하거'
for no,steps,late in re.findall(r"^fine\('f\d+','(.)',.*?,\[([\d,]+)\](,(?:LATE|\['기한))?",pj,re.M):
    i=mok.index(no);seg=t9[t9.index(no+'.법제' if i==0 else no+'.법제',0):];seg=seg[:seg.index(mok[i+1]+'.법제')] if i<14 else seg
    amt=[int(x) for x in re.findall(r'(?<!\d)(250|350|400|500)(?=\d\)|(?:14|30)일|\D|$)',seg)]
    need(sorted(amt)==sorted(int(x) for x in steps.split(',')),f'과태료 {no} {amt} {steps}');need(bool(late)==('차위반시' not in seg),f'과태료 방식 {no}')
ord14=NEW['제14조']['x'];need(all(t in ord14 for t in ('1차위반시에는50만원','2차위반시에는100만원','3차이상의위반시에는200만원')) and '안전관리책임자를지정하지아니한자' in ord14,'조례 과태료')
PEN={'P1':'1년이하의징역또는1천만원이하의벌금','P15':'1천500만원이하의벌금','P10':'1천만원이하의벌금'}
for ho,p in re.findall(r"^crime\('c3[567]-[\d-]+','(제3[567]조제\d+호(?:의2)?)',.*?,(P\d+)\)",pj,re.M):
    a,h,e=re.match(r'(제\d+조)제(\d+)호(의2)?',ho).groups();b=L[a]['x'];need(PEN[p] in b and h+(e or '')+'.' in b,f'벌칙 {ho}')
for a,t in (('제33조',('1년이상10년이하의징역','무기또는3년이상의징역','무기또는5년이상의징역')),('제34조',('7년이하의금고또는7천만원이하의벌금','10년이하의징역또는금고나1억원이하의벌금')),('제34조의2',('5년이하의징역또는1억원이하의벌금',)),('제34조의3',('3년이하의징역또는3천만원이하의벌금',)),('제38조',('5천만원이하의벌금','1억원이하의벌금')),('제13조',('2억원이하의과징금',))):
    for x in t:need(x in L[a]['x'],f'{a} {x}')
P13=json.loads(next((root/'law_snapshots').glob('P-*.json')).read_text())['제13조']['x']
for t in ('경고,시정명령,사용정지,허가취소등','모두병행해야한다','이행기한의다음날부터기산하여5일(공휴일은산입하지아니한다)이내','재차시정명령을하여야한다','명령대상자,위법내용,위반조항,이행내용및명령불이행시의조치내용','이행기한은연장하여서는아니된다'):need(t in P13,'처리규정 제13조 '+t)
for a,t in (('제14조','수리·개조또는이전을명할수있다'),('제26조','저장또는취급하도록명할수있다'),('제11조의2','안전조치의이행을명할수있다'),('제17조','반려하거나그변경을명할수있다'),('제19조의2','그시정을명할수있다'),('제24조','제거등필요한조치를명할수있다'),('제25조','사용을일시정지하거나그사용을제한할것을명할수있다'),('제27조','응급조치를강구하도록명할수있다'),('제23조','감독상필요한명령을할수있다')):need(t in L[a]['x'],f'시정명령 {a}')
t19=R['별표 19']['x'];i=t19.index('유별을달리하는위험물의혼재기준');rows=re.findall(r'제(\d)류([×○]{5})',t19[i:i+400]);ok5=set()
need(len(rows)==6,'혼재 기준표 행')
for a,v in rows:
    for b,m in zip([x for x in '123456' if x!=a],v):
        if m=='○':ok5.add('-'.join(sorted((a,b))))
need(ok5==set(re.findall(r"'(\d-\d)'",re.search(r"const MOVE_OK=\[([^\]]+)\]",(root/'src/mix.js').read_text()).group(1))),f'혼재 기준표 {ok5}')
need('이표는지정수량의' in t19[i:] and '이하의위험물에대하여는적용하지아니한다' in t19[i:] and '고압가스안전관리법」에의한고압가스(소방청장이정하여고시하는것을제외한다)' in t19,'혼재 예외')
t18=R['별표 18']['x']
for t in ('유별을달리하는위험물은동일한저장소(내화구조의격벽으로완전히구획된실이2이상있는저장소에있어서는동일한실.이하제3호에서같다)에저장하지아니하여야한다','옥내저장소또는옥외저장소에있어서다음의각목의규정에의한위험물을저장하는경우로서위험물을유별로정리하여저장하는한편,서로1m이상의간격을두는경우','가.제1류위험물(알칼리금속의과산화물또는이를함유한것을제외한다)과제5류위험물','나.제1류위험물과제6류위험물','다.제1류위험물과제3류위험물중자연발화성물질(황린또는이를함유한것에한한다)','라.제2류위험물중인화성고체와제4류위험물','마.제3류위험물중알킬알루미늄등과제4류위험물(알킬알루미늄또는알킬리튬을함유한것에한한다)','바.제4류위험물중유기과산화물또는이를함유하는것과제5류위험물중유기과산화물또는이를함유한것','황린그밖에물속에저장하는물품과금수성물질은동일한저장소에서저장하지아니하여야한다','지정수량의10배이하마다구분하여상호간0.3m이상의간격'):need(t in t18,'별표 18 '+t[:30])
need('옥내저장탱크의상호간에는0.5m이상' in R['별표 7']['x'] and '상호간에1m(당해2이상의지하저장탱크의용량의합계가지정수량의100배이하인때에는0.5m)이상' in R['별표 8']['x'] and '그수를3이하로하고' in R['별표 9']['x'],'탱크 사이')
for t in ('3분의1이상의너비로할수있다.이경우보유공지의너비는3m이상','4,000배를초과하여저장또는취급하는옥외저장탱크를제외한다','다시' if 0 else '제3호의규정에의하여산출된너비의3분의1이상의너비로할수있다.이경우보유공지의너비는1.5m이상'):need(t in R['별표 6']['x'],'별표 6 '+t[:20])
t3=R['별표 3의2']['x'];need('사용정지일수×0.0574' in t3 and all(x in t3 for x in ('50배이하30배이하30,000','100배이하100,000','500배이하400,000','1,000배이하600,000','2,000배이하800,000','2,000배초과1,000,000')),'과징금')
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

"""「법령 찾기」 원문(src/lawtext-more.js)을 만든다. 사용: python3 make_lawmore.py
law_snapshots/full(law_update.py가 국가법령정보센터에서 받은 전체 원문)에서 LAW_TEXT에 없는 조문·별표·서식만 담는다.
별표는 폭이 정해진 글이라 줄 끝에서 단어가 끊긴다. 문자로 그린 표는 칸으로 되살리고, 끊긴 단어는 법령 전체의 낱말 쓰임을 보고 잇는다. 글자는 바꾸지 않는다."""
import glob,html,json,re,subprocess,unicodedata
from collections import Counter
from pathlib import Path
root=Path(__file__).resolve().parent
BOX=re.compile('[\u2500-\u257f]');V=set('│┃├┝┠┣┤┥┨┫┼┿╂╋┬┯┰┳┴┷┸┻┌┍┎┏┐┑┒┓└┕┖┗┘┙┚┛╀╁╃╄╅╆╇╈╉╊┞┟┡┢┦┧┩┪┭┮┱┲┵┶┹┺');H=set('─━')
w=lambda c:2 if ord(c)>0x7e else 1
width=lambda s:sum(map(w,s))
def clean(s):
    """원문 자료에서 '?'로 깨진 가운뎃점과 로마숫자(별표 4의 Ⅻ, 별표 6의 Ⅺ)를 되살린다"""
    s=html.unescape(html.unescape(s or '')).replace('ㆍ','·').replace('\xa0',' ')
    s=re.sub(r'(별표 4 )\?(?=\s*제)','\\1Ⅻ',s);s=re.sub(r'(별표 6 )\?(?=\s*제)','\\1Ⅺ',s)
    return s.replace('H?pD2+α','H≤pD²+α').replace('H>pD2+α','H>pD²+α').replace('h=H-p(D2-d2)','h=H-p(D²-d²)').replace('?','·')
HIST=re.compile(r'\s*<(?:개정|신설|본조신설|전문개정|제목개정|단서|종전|삭제|시행일)[^>]*>|\[(?:본조신설|전문개정|제목개정|시행일|종전|본조)[^\]]*\]|\[제\d+조(?:의\d+)?(?:에서|는|로)[^\]]*\]|</?[a-zA-Z][^>]*>')
FULL={Path(f).name.split('-')[0]:json.loads(Path(f).read_text()) for f in sorted(glob.glob(str(root/'law_snapshots/full/*.json')))}
HAVE=json.loads(subprocess.check_output(['node','-e',"const fs=require('fs'),vm=require('vm'),c=vm.createContext({});vm.runInContext(['lawtext','lawtext-law','lawtext-ord'].map(f=>fs.readFileSync('src/'+f+'.js','utf8')).join('\\n')+';globalThis.T=LAW_TEXT',c);console.log(JSON.stringify(Object.fromEntries(Object.entries(c.T).map(([k,v])=>[k,v]))))"],cwd=root))
# 낱말 쓰임: 줄 가운데에 있는 말만 센다(줄 끝·처음은 끊겼을 수 있다)
WORD=Counter()
for d in FULL.values():
    for v in d.values():
        for x in v['x']:
            for l in clean(x).split('\n'):
                WORD.update(BOX.sub(' ',l).split()[1:-1])
for d in HAVE.values():
    for t in d.values():WORD.update(t.split())
for t,n in list(WORD.items()):
    s=[x for x in re.split(r'[^가-힣]+',t) if x]
    if s and s!=[t]:WORD.update({x:n for x in s})
PRE=Counter()
for t,n in WORD.items():
    for i in range(1,len(t)+1):PRE[t[:i]]+=n
JOSA=re.compile(r'^(?:은|는|이|가|을|를|의|에|에서|에게|으로|로|와|과|도|만|까지|부터|및|또는)(?=[\s,.)]|$)')
# 낱말 쓰임만으로 가리지 못하는 줄 끝. 눈으로 확인해 적었다(앞말|뒷말).
APART=[x.split('|') for x in re.split(r' (?=\S+\|)','하여야|한다 그|밖의 대신|옥내소화전설비 돌출하도록|할 청색바탕에|백색문자로 스파크로|인한 작동이|곤란한 가동되도록|할 이상|인접하여 하중의|크기와 호에서|"미소침하 미소침하측정기간의|최종일까지의 평판재하시험의|평판재하시험값이 비정상적으로|상승하는 직사각형으로|할 공인시험기관에서|시험 것이거나|이와 지표면은|불연성과 이들과|동등 옆판까지의|사이에 46.7kPa|이상인 입자지름|5㎜ 1.1배|이하의 직선과의|내각이 동력원을|이용하여 오일모터를|경유하여 완충용이음은|내압 합성수지제품을|사용할 발진되지|아니하는 천연암반내에|설치할 방화지구안에|위치하는 구획실의|면적이 기기를|말한다 고정급유설비로부터|4m 개방상태에|있는 제4호까지에서|규정한 하천관리상|필요한 버스터미널로부터|45m 출입하거나|근무하는 두거나|단열재 접촉하지|아니하도록 과대한|응력이 비파괴시험으로|갈음할 점검상자에는|가연성증기를 이내마다의|방재상 이하|"분무도장작업등의 이하|"감지층 "△"|표시는 정전시|등의 비상용전원과|관련되는 보호상자에|수납되어 주입하는데|필요한 공조설비는|제1호마목에서 소화장치가|내장 스프링클러헤드까지의|수평거리가 일제개방밸브에|의하여 설치개수에|2.4㎥를 수납하기|위한 종이포대를|내장용기로 톤수가|300미만인 이송취급을|하는 이동탱크저장소로부터|해당 주입관내의|유속을 물류터미널의|주차장으로서 보냉|컨테이너에 밸브와|폐쇄장치 검사방법에|따른')]
JOIN=[x.split('|') for x in re.split(r' (?=\S+\|)','90%|[미소한 50%|에 가스|탐지기 안전|설비 배|수) 직사|각형으로 직|사각형으로 제3|류 제4|류 제5|류 포함|될 지하층|으로서 10㎏|인 표준관입시험(標|準貫 유|면의 경질유|리 적|색문자 가|동(可動) 압력배출장치]|는 수|치중 부|상(浮 벽이|나 구|조이어야 70|㎪ 130|㎪ Ⅲ|에서 표지|에는 들어|가지 80ℓ|를 주유작업|자의 내|려 한다)|는 같다]|는 안전관리법」|에 펌프실등”|이라 수|압, 浮標)|에 지|지할 방|지시설)이 계획|하상 계획|하폭이 한한다)|을 한한다)|로서 유지|하여야 단|층의 60분|+방화문 바닥|면적이 산|정할 배|합실에서 제1항제|1호에 제외한다]|의 기체]|를 기|능점검 충|격등을 한|다(중요기준) 표|시에 직|선과 층|고를 벽|면에 천|연기념물등에 제2조|제1호에 주의|표시')]
def glue(a,b):
    """줄 끝 a와 다음 줄 처음 b 사이에 띄어쓰기가 있어야 하면 ' '"""
    if not a or not b:return ''
    for l,o in ((APART,' '),(JOIN,'')):
        if any((re.search(r'(?:^|[\s(「“"·:])'+re.escape(p)+'$',a) if len(p)<3 else a.endswith(p)) and b.startswith(q) for p,q in l):return o
    x=a.split()[-1];y=b.split()[0]
    if not re.search(r'[가-힣A-Za-z0-9]$',x):return '' if x[-1] in '(「『·["“' else ' '
    if not re.match(r'[가-힣A-Za-z0-9]',y):return '' if y[0] in ')」』,.·]”"%℃㎡㎥㎜㎝ℓ' or y[0]=='(' else ' '
    if re.search(r'[A-Za-z]$',x) and re.match('[A-Za-z]',y):return ' '
    if re.search(r'\d$',x) and re.match(r'\d',y):return ''
    if re.search(r'\d$',x) and re.match(r'[가-힣]',y):return '' if PRE[re.search(r'\d+$',x).group()+y[:2]] or re.match(r'(?:배|일|월|년|개|명|조|항|호|분|시간|층|대|이상)',y) and y[:2]!='이상' else ' '
    core=re.sub(r'[,.)」]+.*$','',y);tail=re.split(r'[^가-힣]',x)[-1] or x;
    joined=max([WORD[tail+y],WORD[tail+core]]+[PRE[tail+core[:n]] for n in (1,2,3) if n<=len(core) and len(tail+core[:n])>=3] or [0])
    full=max(WORD[tail+core],WORD[tail+y]);apart=min(WORD[tail],PRE[core[:2]] if len(core)>1 else WORD[core])
    if full and full>=apart/6:return ''
    if core in ('및','또는','등','중','내지','그','수','이상','이하','미만','초과'):return ' '
    if core in ('으로','에서','에게','까지','부터','하는','한다','하여','하지'):return '' if joined or not WORD[tail] or core in ('으로','에서') else ' '
    if len(tail)==1 and (full>=2 or joined and len(core)>2 and tail not in '그이및등수각단본전할한된될인'):return ''
    if re.search('[가를을의에는은과와로]$',tail) and (WORD[tail] or WORD[tail[:-1]]) and WORD[y] and not full:return ' '
    if len(tail)>2 and tail[-1] in '한된는할인' and WORD[y]>4 and not full:return ' '
    if not WORD[tail]:return ''
    if not WORD[y] and not WORD[core] and joined:return ''
    if len(core)==1 and core in '은는이가을를의에로와과도만다':return ''
    return '' if joined>apart*1.5 else ' '
MARK=re.compile(r'^(?:[ⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩⅪⅫ]+(?:의\d)?\. |\d+(?:의\d+)?\. |[가-하거너더러머버서어저처커터퍼허]\. |\(?\d+\) |\(?[가-하]\) |[①-⑮] ?|비고|※|\[부표|■|◎|○ |- )')
KA='가나다라마바사아자차카타파하거너더러머버서어저처커터퍼허'
def paras(lines,W):
    """폭이 정해진 줄들을 문단으로"""
    out=[];mok='';prev=''
    for l in lines:
        s=re.sub(r'\s+',' ',l).strip()
        if not s:
            prev='';continue
        m=MARK.match(s);new=bool(m)
        if m and re.match(r'[가-힣][.)] ',s) and s[0] in KA:
            k=s[0];new=k=='가' and not re.search(r'[가-힣]$',prev.strip()) or mok and KA.find(k)==KA.find(mok)+1
            if k=='다' and re.search(r'(?:아니한|하여야 한|한|있|없|는|된|않는|본|니한|야 한)$',prev.strip()):new=False
            if new:mok=k
        p=prev.strip();num=re.match(r'\d',s) and not ('.' in p and re.fullmatch(r'\d',s)) and (re.search(r'(?:미만|이하|이상|초과)$',p) or re.fullmatch(r'[\d.,]+',s) and re.fullmatch(r'[\d.,]+',p));full=p and not num and (width(prev.rstrip())>=W-7 or width(prev.rstrip())>=W*.72 and not re.search(r'(?:[.:)]|것|경우|함|임|호|기준|사항)$',p))
        if not out or new or not full:out.append(s)
        else:out[-1]+=('' if W<=4 else glue(out[-1],s))+s
        if re.match(r'\d+(?:의\d+)?\. |[Ⅰ-Ⅻ]',s) and new:mok=''
        prev=l
    return out
def table(rows):
    """문자로 그린 표 → (칸 [글, 가로 합침, 세로 합침]의 줄 목록, 믿을 수 있는가)
    쪽이 바뀌며 칸 폭이 달라졌거나 칸이 네모로 떨어지지 않으면 믿지 않는다. 그런 표는 원문의 줄을 그대로 싣는다(grid)."""
    def cells(l):
        p=0;o=[]
        for c in l:o.append((p,c));p+=w(c)
        return o
    R=[cells(l) for l in rows];sep=[any(c in H for _,c in r) and not re.search(r'[가-힣A-Za-z0-9]',''.join(c for _,c in r)) or sum(c in H for _,c in r)>2 for r in R]
    xs=Counter(p for r in R for p,c in r if c in V)
    X=sorted(p for p,n in xs.items())
    if len(X)<1:return None
    L0=min(p for r in R for p,c in r if BOX.match(c));X1=max(p+2 for r in R for p,c in r if BOX.match(c))
    # 양옆이 트인 표(서식 모양)도 있다
    if min(X)>L0:X=[L0-2]+X
    if max(X)<X1-2:X.append(X1)
    # 안쪽 폭이 없는 칸(쪽이 바뀌며 세로줄이 한 칸 밀린 곳)은 옆 칸과 합친다
    Z=[X[0]];near={X[0]:{X[0]}}
    for x in X[1:]:
        if x-Z[-1]<=2:near[Z[-1]].add(x)
        else:Z.append(x);near[x]={x}
    shift=len(Z)!=len(X);X=Z
    if len(X)<2:return None
    seps=[i for i,s in enumerate(sep) if s]
    if len(seps)<2:return None
    Y=seps if seps[0]==0 else [-1]+seps
    if Y[-1]!=len(R)-1:Y.append(len(R))
    nr,nc=len(Y)-1,len(X)-1
    if nr<1 or nc<1:return None
    at=[dict(r) for r in R]
    ch=lambda y,x:next((at[y][q] for q in near[x] if at[y].get(q,' ') in V),' ')
    par=list(range(nr*nc))
    def find(i):
        while par[i]!=i:i=par[i]
        return i
    for r in range(nr):
        body=range(Y[r]+1,Y[r+1])
        for c in range(nc):
            if c+1<nc:
                x=X[c+1]
                n=sum(ch(y,x) in V for y in body)
                if body and n*2<len(body) or not len(body):par[find(r*nc+c+1)]=find(r*nc+c)
            if r+1<nr:
                y=Y[r+1];span=[p for p in range(X[c]+2,X[c+1]) if p in at[y]]
                if span and sum(at[y][p] in H for p in span)*2<len(span):par[find((r+1)*nc+c)]=find(r*nc+c)
    # 줄마다 세로줄로 자른 글을 가장 가까운 칸에 넣는다
    def pieces(y):
        p0=None;b='';o=[]
        for p,c in R[y]+[(9999,'│')]:
            if BOX.match(c):
                if b.strip() or p0 is not None:o.append((X[0] if p0 is None else p0,b))
                p0,b=p,''
            else:b+=c
        d={}
        for p,s in o:
            if s.strip():c=min(range(nc),key=lambda c:abs(X[c]-p));d[c]=d[c]+' '+s if c in d else s
        return d
    P=[pieces(y) for y in range(len(R))]
    vs=lambda y:frozenset(p for p,c in R[y] if c in V);sure=not shift and all(sep[y] or sep[y+1] or vs(y)==vs(y+1) for y in range(len(R)-1))
    G={}
    for r in range(nr):
        for c in range(nc):G.setdefault(find(r*nc+c),[]).append((r,c))
    cell=[];pos=[]
    def put(r0,r1,c0,c1,rows):cell.append((r0,r1,c0,c1,set(rows)))
    for g in G.values():
        r0,r1=min(r for r,_ in g),max(r for r,_ in g);c0,c1=min(c for _,c in g),max(c for _,c in g)
        if len(g)==(r1-r0+1)*(c1-c0+1):put(r0,r1,c0,c1,range(Y[r0]+1,Y[r1+1]));continue
        sure=False  # 네모가 아닌 칸은 줄 묶음마다 나눈다
        runs=[]
        for r in range(r0,r1+1):
            cs=sorted(c for x,c in g if x==r);s=None
            for c in cs:
                if s and c==s[1]+1:s[1]=c
                else:
                    s=[c,c];runs.append([r,r,s])
        m=[]
        for a,b,s in runs:
            k=next((q for q in m if q[2]==s and q[1]==a-1),None)
            if k:k[1]=b
            else:m.append([a,b,s])
        for a,b,(x,z) in m:put(a,b,x,z,range(Y[a]+1,Y[b+1]+(1 if b<r1 and Y[b+1]<len(R) else 0)))
    # 가로줄과 같은 줄에 적힌 글(옆 칸만 나뉜 곳)은 바로 위 칸에 붙인다
    done={(y,c) for r0,r1,c0,c1,ys in cell for y in ys for c in range(c0,c1+1)}
    for y in range(len(R)):
        for c in P[y]:
            if (y,c) not in done and y in Y[1:]:
                r=Y.index(y)-1;next(q for q in cell if q[0]<=r<=q[1] and q[2]<=c<=q[3])[4].add(y)
    out=[[] for _ in range(nr)]
    for r0,r1,c0,c1,ys in cell:
        seg=[' '.join(P[y][c] for c in range(c0,c1+1) if c in P[y]) for y in sorted(ys)]
        body=[bool(s.strip()) for s in seg]  # 칸 가운데의 빈 줄은 옆 칸과 줄을 맞춘 것이라 풀면 값이 어긋난다
        while body and not body[-1]:body.pop()
        while body and not body[0]:body.pop(0)
        if body and not all(body) and (X[c1+1]-X[c0]<=30 or c0>0 and X[c1+1]-X[c0]<=44) and any(re.search(r'\d',s) for s in seg):sure=False
        pos.append([min(ys),max(ys),X[c0],X[c1+1],'\n'.join(paras(seg,X[c1+1]-X[c0]-2))])
        out[r0].append((c0,'\n'.join(paras(seg,X[c1+1]-X[c0]-2)),c1-c0+1,r1-r0+1))
    return [[[a,cs,rs] for _,a,cs,rs in sorted(q)] for q in out],sure and nc<=max(map(len,out))+1,sorted(pos,key=lambda q:(q[0],q[2]))
def grid(rows,pos=None):
    """칸으로 되살리기 어려운 표는 원문의 줄을 그대로 싣는다(g). 글자를 하나도 빼지 않는다. s는 찾기와 위치 표시에 쓰는 칸 [첫 줄, 끝 줄, 왼쪽, 오른쪽, 글]"""
    s=[q for q in pos if q[4].strip()] if pos else [[i,i,-1,999,re.sub(r'\s+',' ',BOX.sub(' ',x)).strip()] for i,x in enumerate(rows) if chars(x)]
    return '▦'+json.dumps({'g':rows,'s':s},ensure_ascii=False,separators=(',',':'))
def chars(s):return re.sub(r'\s','',BOX.sub('',s))
weak=[]
def refit(part):
    """시행규칙 별표 17의 적응성 표는 쪽이 바뀌면서 칸 폭이 달라진다. 뒤쪽을 앞쪽 폭에 맞춰 ○가 제 칸에 들어가게 한다"""
    pos=lambda l:[p for p,c in zip([sum(map(w,l[:i])) for i in range(len(l))],l) if c in V]
    part=[re.sub('^┠┬','┠─',re.sub('^┃├','┠─',l)) if i<17 else l for i,l in enumerate(part)];part=[re.sub('^┃│(?=[물포])','┃  ',l) for l in part];full=[pos(l) for l in part if l.startswith('┠') and len(pos(l))>=14];B1=full[0][-13:];B2=next(b for b in full if b[-13:]!=B1)[-13:];out=[]
    for l in part:
        P=pos(l)
        if len(P)<13 or P[-13:]==B1 or sum(p in B2 for p in P)<9:out.append(l);continue
        cut=[];p=0;s=''
        for c in l:
            if p in B2:cut.append(s);s=''
            s+=c;p+=w(c)
        head=cut[0];s=head+('─' if head[-1] in H else ' ')*0
        fill=lambda x,n:x+(('─'*((n-width(x))//2)) if x[-1] in H else ' '*(n-width(x)))
        s=fill(head,B1[0])
        for i in range(12):s+=fill(cut[i+1],B1[i+1]-B1[i])
        if len(out) and '포소화설비' in out[-1] and '불활성가스' in s:out.append(next(x for x in out if x.startswith('┠─') and '┼' in x))  # 쪽이 바뀌는 곳에 빠진 가로줄
        out.append(s+l[-1])
    return out
def annex(text,title,label):
    L=[l.rstrip() for l in clean(text).split('\n')]
    if len(L)>4:
        for o in (1,0):
            if sum(not l.strip() for l in L[o::2])>=len(L[o::2])*.9:L=L[1-o::2];break
    if label=='별표 6' and any('┃┃' in l for l in L):  # 시행령 별표 6은 두 쪽이 옆으로 붙어 온다
        cut=next(sum(map(w,l[:l.index('┃┃')+1])) for l in L if '┃┃' in l);A=[];B=[]
        for l in L:
            p=0;a=b=''
            for c in l:
                if p<cut:a+=c
                else:b+=c
                p+=w(c)
            A.append(a);B.append(b)
        A=[x[2:] if x.startswith('  ') else x for x in A];mid=next(x for x in B if re.match('^┃ +├─+┤ +┃',x));L=[x for x in A if x.strip()]+[mid]+[x for x in B if x.strip() and not x.startswith('┌')];L=[l for l in L if not l.strip().startswith('■')]
    L=[HIST.sub(lambda m:' '*width(m.group(0)) if BOX.search(l) else '',l) if '<' in l else l for l in L if not l.startswith('■')]
    blocks=[]
    for l in L:
        t=bool(BOX.search(l))
        if not blocks or blocks[-1][0]!=t:
            if not l.strip() and blocks:
                blocks[-1][1].append(l);continue
            blocks.append([t,[]])
        blocks[-1][1].append(l)
    if blocks and not blocks[0][0]:  # 제목이 본문 앞에 되풀이된다
        a='';T0=chars(clean(title));ls=blocks[0][1]
        for i,l in enumerate(ls):
            a+=chars(l)
            if a and T0.startswith(a) and (a==T0 or i+1==len(ls) or not T0.startswith(a+chars(ls[i+1]))) :
                if len(a)>5:blocks[0][1]=ls[i+1:]
                break
            if a and not T0.startswith(a):break
    out=[];fail=0
    for t,ls in blocks:
        while ls and not ls[-1].strip():ls.pop()
        if not t:
            W=max([width(l) for l in ls]or[0]);out+=paras(ls,W);continue
        # 표 안에 섞인 빈 줄은 버리고, 표가 바뀌면 나눈다
        part=[]
        for l in [x for x in ls if x.strip()]+[None]:
            if l is None or (part and re.match(r'^\s*[┌┏┍┎]',l)):
                fit=None;src=part
                if part and label=='별표 17' and any('대상물 구분' in x for x in part):
                    marks=[[c.strip() for c in re.split('[│┃]',x)[-13:-1]] for x in part[6:] if '─' not in x and re.search('[○△]',x)]
                    try:part=refit(part);fit=marks
                    except Exception:pass
                T,sure,pos=(table(part) if part else None) or (None,False,[])
                if T and fit:sure=[[c[0] for c in r[-12:]] for r in T if r][3:]==fit  # 폭을 맞춘 표는 ○ 자리가 원문 줄과 모두 같을 때만 표로 싣는다
                if T and chars(''.join(part)) and Counter(chars(''.join(part)))==Counter(chars(''.join(c[0] for r in T for c in r))):
                    if sure:out.append('⊞'+json.dumps([r for r in T if r],ensure_ascii=False,separators=(',',':')))
                    else:
                        weak.append(label);out.append(grid(src,pos))
                elif part and chars(''.join(part)):
                    fail+=1;out.append(grid(src))
                part=[]
            if l is not None:part.append(l)
    return out,fail
def article(k,label,v):
    out=[]
    for i,s in enumerate(v['x']):
        s=HIST.sub('',clean(s));s=re.sub(r'\n\s*(?=[①-⑮]|\d+(?:의\d+)?\. |[가-하]\. |\d+\) )','\x00',s)
        out+=[x for x in (re.sub(r'\s+',' ',BOX.sub(' ',y)).strip() for y in s.split('\x00')) if x]
    m=re.match(r'(제\s*\d+\s*조(?:의\s*\d+)?\s*\([^)]*\))\s*(.*)',out[0])
    if m:out[:1]=[m.group(1)]+([m.group(2)] if m.group(2) else [])
    return out
def romans(p,x):
    """원문 자료에서 '?'로 깨진 로마숫자 11·12를 자리에 맞게 되살린다. 제목은 차례로, 인용은 그 별표의 어느 부를 가리키는지로 가린다"""
    n=iter('ⅪⅫ');x=re.sub(r'(?m)^(\s*)\?(?=\. \S)',lambda m:m.group(1)+next(n,'?'),x)
    # 필렛용접 사이즈 식: '?'는 ≥가 깨진 것이고, 근호 줄과 아래첨자 줄이 나뉘어 있다
    if p=='별표 6':x=re.sub(r'[^\n]*──+[^\n]*\n\s*t₁\?S\s+√\s+2t\s+\(단, S\?4\.5\)[^\n]*\n\s*\?\s+₂',lambda m:'  t₁ ≥ S ≥ √(2t₂) (단, S ≥ 4.5)'+'\n'*m.group(0).count('\n'),x)
    if p in ('별표 5','별표 6','별표 11'):x=re.sub(r'(별표\s*4\s*)\?(?=\s*(?:제|각))',r'\1Ⅺ',x)
    if p in ('별표 7','별표 8','별표 10'):x=re.sub(r'(별표\s*6\s*)\?',r'\1Ⅺ',x)
    # 원문의 식이 그림이라 글자로 오지 않는다
    if p=='별표 4':x=re.sub(r'(?m)^(\s*)(D\s*:\s*거리\(m\))',r'\1(원문에 그림으로 실린 식) D = 51.1 × ∛N\n\1\2',x)
    if p=='별표 16':
        x=re.sub(r'(별표\s*4\s*)\?(?=\s*(?:각|제1호))',r'\1Ⅺ',x);x=re.sub(r'(별표\s*4\s*)\?(?=\s*제[234]호)',r'\1Ⅻ',x)
        x=re.sub(r'((?:위험물만을|있어서는)\s*)\?(?=\s*(?:의|에))',r'\1Ⅺ',x);x=re.sub(r'(기준\s*은\s*)\?(?=\s*에)',r'\1Ⅻ',x)
    return x
def safe_annex(x,t,label):
    """새 시행본의 모양이 예상과 달라 바꾸지 못하면 표 없이 글만 싣는다"""
    try:return annex(x,t,label)
    except Exception:return [grid([l for l in clean(x).split('\n') if l.strip() and not l.startswith('■')])],1
def convert(k,d):
    """한 시행본 전체 → ({조문·별표: 글}, {서식: 글}, 표를 못 살린 곳). 앱에 부표를 빼고 실은 별표는 본문과 부표를 나눈다"""
    text={};form={};bad=[];items=dict(d)
    if any(p.startswith('본문') for p in d):  # 조례·훈령: 조문이 한 덩어리로 온다
        items={p:v for p,v in d.items() if not p.startswith('본문')}
        for p,v in d.items():
            if p.startswith('본문'):
                for seg in re.split(r'(?=^\s*제\s*\d+\s*조(?:의\s*\d+)?\s*\()',clean(v['x'][0]),flags=re.M):
                    m=re.match(r'\s*제\s*(\d+)\s*조(?:의\s*(\d+))?\s*\(',seg)
                    if m:items.setdefault('제'+m.group(1)+'조'+('의'+m.group(2) if m.group(2) else ''),{'t':'','x':[seg]})
    for p,v in items.items():
        x=v['x'][0]
        if k=='R' and p.startswith('별표'):x=romans(p,html.unescape(html.unescape(x)))
        if k=='R' and p in ('별표 4','별표 5','별표 18') and '[부표' in x:
            y=x[x.index('[부표'):];x=re.sub(r'\n\s*■[^\n]*$','\n',x[:x.index('[부표')]);t,f=safe_annex(y,'',p+' 부표')
            if f:bad.append((k,p+' 부표',f))
            text[p+' 부표']=p+' 부표 '+v['t']+'\n'+'\n'.join(t)
        if p.startswith('부칙'):continue
        if p.startswith('제'):
            t=article(k,p,v)
            if len(t)<2 and re.search(r'삭제',''.join(v['x'])):continue
            text[p]='\n'.join(t)
        elif p.startswith('별표'):
            t,f=safe_annex(x,v['t'],p)
            if f:bad.append((k,p,f))
            text[p]=p+' '+v['t']+'\n'+'\n'.join(t)
        else:  # 서식·별지: 찾기에만 쓴다. 칸 글을 줄로 푼다.
            L=[l for l in clean(re.sub(r'\?',' ',x)).split('\n') if l.strip() and not l.startswith('■')]
            S=[re.sub(r'\s+',' ',x).strip() for l in L for x in re.split('[\u2500-\u257f]+',l)]
            form[p]=v['t']+'\n'+'\n'.join(x for x in S if x)
    return text,form,bad
bare=lambda s:re.sub(r'[^가-힣A-Za-z0-9○△]','',re.sub(r'"[^"]*",\d+,\d+',lambda m:m.group(0).rsplit(',',2)[0],s))
def differ(old,new):
    """두 시행본에서 글자가 달라진 조문만. 없어진 조문은 빈 글"""
    return {p:new.get(p,'') for p in [*old,*(q for q in new if q not in old)] if bare(old.get(p,''))!=bare(new.get(p,''))}
ALL={k:convert(k,d) for k,d in FULL.items()};bad=[b for a in ALL.values() for b in a[2]]
MORE={k:m for k,(t,_,_) in ALL.items() if (m:={p:x for p,x in t.items() if p not in HAVE.get(k,{})})};FORM={k:f for k,(_,f,_) in ALL.items() if f}
if __name__=='__main__':
    enc=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':')).replace('</','<\\/').replace('\u2028','')
    q='/* make_lawmore.py가 만든 파일. 직접 고치지 않는다. 「법령 찾기」에서만 쓴다. ⊞로 시작하는 줄은 표([글,가로 합침,세로 합침]). */\n'
    (root/'src/lawtext-more.js').write_text(q+'const LAW_MORE='+enc(MORE)+';\nconst LAW_FORM='+enc(FORM)+';\n')
    print({k:len(v) for k,v in MORE.items()},{k:len(v) for k,v in FORM.items()},'표를 못 살린 곳',bad,'글만 옮긴 표',Counter(weak),(root/'src/lawtext-more.js').stat().st_size)

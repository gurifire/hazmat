"""원문 표만 보고 따로 쓴 판정으로 앱 판정을 맞춰 본다(앱 코드는 쓰지 않는다).
소화난이도·경보·피뢰·공지·의무·수수료, 기한·처리기간, 과징금, 탱크검사 수수료, 혼재, 소량위험물."""
import json,glob,os,sys,re,math,random,collections,datetime as dt
from fractions import Fraction as F
from playwright.sync_api import sync_playwright
U='file://'+os.path.abspath(glob.glob('위험물어봐_V*.html')[0])
J="""(seed)=>{let s=seed;const rnd=()=>{s=(s*1103515245+12345)%2147483648;return s/2147483648},pick=a=>a[Math.floor(rnd()*a.length)];
const KS=[.1,.2,.5,.999,1,4.9,5,5.1,9.99,10,10.1,19.9,20,20.1,29.9,30,39,40,40.1,49,50,50.1,99,100,101,149,150,199,200,201,499,500,501,999,1000,1001,2000,2001,2999,3000,3001,4000,4001,12000,120000,240000,480000,500000];
const out=[];for(let f=1;f<14;f++)for(let n=0;n<700;n++){const c=makeCase('inspection');c.permitMode=pick(['permitted','permitted','exempt']);c.facility=String(f);c.samePlace='yes';c.cond={};
const k=pick([1,1,1,2,3]);c.materials=[];for(let i=0;i<k;i++){const m=pick(MATERIALS),d=pick(m.options);c.materials.push({mid:m.id,d:String(d),q:String(Math.round(d*pick(KS)/(k>1?pick([1,2,10]):1)*100)/100),confirm:true})}
for(let t=0;t<6;t++)for(const x of condsFor(c))if(c.cond[x.k]===undefined)c.cond[x.k]=x.opts===null?pick(['','100','149','150','151','499','500','599','600','999','1000','4','5','99','100']):pick([...x.opts.map(o=>o[0]),'']);
const sh=new Set(condsFor(c).map(x=>x.k));for(const kk of Object.keys(c.cond))if(!sh.has(kk))delete c.cond[kk];
c.buried=pick(['yes','no','']);c.gen=f===13?pick(['burner','fill','hydraulic','mine','other','']):'';
if([3].includes(f))c.liquid=pick(['','','499999','500000','999999','1000000','10000000','50000000']);
const r=ratio(c),N=facilityNeeds(c),X=hintContext(c),D=legalDuties(c);
out.push({f,mats:c.materials.map(m=>{const z=MATERIALS.find(x=>x.id===m.mid);return [Number(m.mid),z.group,Number(m.d),Number(m.q),z.units]}),cond:c.cond,buried:c.buried,gen:c.gen,liquid:c.liquid||'',perm:c.permitMode,total:r.ok?fmt(r.total,6):null,level:N.level,rows:Object.fromEntries(N.rows.map(x=>[x.k,x.v])),duty:Object.fromEntries(D.map(d=>[d.id,d.status])),fee:permitFee(X),fee2:permitFee(X,2)})}return out}"""
with sync_playwright() as p:
    g=p.chromium.launch().new_page();g.goto(U);g.wait_for_timeout(400);D=[]
    for sd in (11,222,3333,44444):D+=g.evaluate(J,sd)
bad1=collections.defaultdict(list)
def num(v):
    try:return float(v)
    except:return None
for c in D:
    f=c['f'];C=c['cond'];g=C.get;y=lambda k:g(k)=='yes'
    M=c['mats'];N=sum(F(str(q))/F(str(d)) for _,_,d,q,_ in M);ids=[m[0] for m in M];G=[m[1] for m in M]
    hi=all(i in(36,37,38,39) for i in ids);hp=hi and y('hp');six=all(x=='제6류' for x in G)
    low=all((x=='제2류' and i!=18) or i in(36,37,38,39) for i,x in zip(ids,G))
    solid=all(x in('제1류','제2류') for x in G) or (all(x in('제1류','제2류','제3류','제5류') for x in G) and y('solid'))
    ar=num(g('floor')) ;A=ar if ar is not None else -1
    one=two=False
    if f in(1,13):
        one=A>=1000 or (N>=100 and not hp) or (y('high') and not hp) or (f==13 and g('mixed')=='open' and not hp and not(y('sp16') and g('spt')=='chem'))
        two=A>=600 or (N>=10 and not hp)
        if f==13 and y('sp16') and not hp:
            if not one and not two: two=None
    elif f==2:
        one=(N>=150 and not hp) or (A>150 and not low and not y('split')) or (y('high') and not y('multi')) or (g('mixed')=='open' and not low)
        two=y('multi') or y('small') or (N>=10 and not hp) or A>150 or g('mixed') in('open','sep')
    elif f in(3,4):
        ex=six or hp
        one=(y('surf') and not ex) or (f==3 and solid and N>=100)or(f==4 and g('multi')=='open' and y('f38'))
        vol=None
        if f==3:
            if c['liquid']:vol=float(c['liquid'])
            elif len(M)==1 and M[0][4]=='L':vol=M[0][3]
            if vol and vol>=240000 and not ex and not any(m[4]=='kg' for m in M):one=True
        two=not ex
    elif f==8:
        sa=num(g('sulf')) if 13 in ids else None
        s3=sum(F(str(q))/F(str(d)) for i,_,d,q,_ in M if i in(31,32,33) or (i==18 and g('f21')!='no'))
        rest=sum(F(str(q))/F(str(d)) for i,_,d,q,_ in M if i!=13)
        one=(sa is not None and sa>=100) or s3>=100
        two=(sa is not None and sa>=5) or s3>=10 or (rest>=100 and not hp)
    elif f==9:one=(y('surf') and not six and not hp) or (solid and N>=100)
    elif f==10:one=y('a500');two=y('indoor')
    elif f==11:two=N>20
    elif f==12:one=True
    lv='Ⅰ' if one else '?' if two is None else 'Ⅱ' if two else 'Ⅲ'
    if lv!='?' and lv!=c['level']:bad1['소화난이도',f].append((lv,c))
    R=c['rows']
    # 경보
    det=False
    if f in(1,13):det=A>=500 or (N>=100 and not hp and y('inside')) or (f==13 and g('mixed')=='open')
    if f==2:det=(N>=100 and not hp) or (A>=500 if (low or y('split')) else A>150) or (y('high') and not y('multi')) or (g('mixed')=='open' and not low)
    if f==4:det=g('multi') in('open','sep') and one
    if f==10:det=y('indoor')
    b=R.get('경보설비','')
    if f==3 and vol and vol>=1e7 and any(i in(30,31,32,33) for i in ids):w='속보'
    elif f==12:w='비상벨'
    elif f==7:w=None
    elif N<10:w='의무 대상 아님'
    else:w='자동화재탐지설비(' if det else '1종 이상'
    if (w is None and b) or (w and w not in b) or (w=='1종 이상' and '자동화재탐지설비(' in b) or (w=='의무 대상 아님' and det!=('설치할지 검토' in b)):bad1['경보',f].append((w,c))
    # 피뢰
    w=f==12 or (f in(1,2,3,13) and N>=10 and not six)
    if w!=('피뢰설비' in R):bad1['피뢰',f].append((w,c))
    # 공지(일반 기준)
    p=R.get('보유공지','')
    des=f==2 and any(i==40 or i==50 and y('desig') for i in ids) and '지정과산화물' in p
    if f in(1,2,3,8,13) and '특례' not in p.split('.')[0] and not des and '복합용도' not in p:
        T={1:[(10,3),(9e99,5)],3:[(500,3),(1000,5),(2000,9),(3000,12),(4000,15),(9e99,'탱크 지름')],8:[(10,3),(20,5),(50,9),(200,12),(9e99,15)]}
        if f==2:
            a=next(r for r in[(5,0,.5),(10,1,1.5),(20,2,3),(50,3,5),(200,5,10),(9e99,10,15)] if N<=r[0])
            w=('필요 없음' if not a[1] else '%gm'%a[1]) if y('proof') else '%gm'%a[2]
        else:
            w=next(v for k,v in T[1 if f==13 else f] if N<=k);w=w if isinstance(w,str) else '%gm'%w
        if w not in p:bad1['공지',f].append((w,c))
    # 의무
    W=c['duty'];four=sum(F(str(q))/F(str(d)) for i,x,d,q,_ in M if x=='제4류')
    lim={1:10,2:150,3:200,8:100}.get(f)
    if f in(9,12):pv='yes'
    elif f==13:
        if N<10:pv='no'
        else:
            a1=sum(F(str(q))/F(str(d)) for i,_,d,q,_ in M if i in(31,32,33))
            okq=all(x=='제4류' and i!=30 for i,x in zip(ids,G)) and N<=50 and a1<=10
            pv='yes' if not okq else 'no' if c['gen'] in('burner','fill') else 'unknown' if c['gen']=='' else 'yes'
    else:pv='yes' if lim and N>=lim else 'no'
    if W['prevention']!=pv:bad1['예방규정',f].append((pv,c))
    pe='yes' if f in(5,7) or pv=='yes' else 'no'
    if f in(1,10,13) and pe!='yes':pe='yes' if c['buried']=='yes' else 'unknown' if c['buried']=='' or pv=='unknown' else 'no'
    if W['periodic']!=pe:bad1['정기점검',f].append((pe,c))
    w='no' if pv=='no' or N<3000 else 'yes' if pv=='yes' else 'unknown'
    if W['evaluation']!=w:bad1['평가',f].append((w,c))
    if W['manager']!=('no' if f==7 or c['perm']=='exempt' else 'yes'):bad1['선임',f].append((0,c))
    if f in(1,13) and W['technology']!=('yes' if N>=1000 else 'no'):bad1['기술검토',f].append((0,c))
    if f==9 and W['technology']!='yes' or f not in(1,3,9,13) and W['technology']!='no':bad1['기술검토',f].append((0,c))
    if f==3:
        v=float(c['liquid']) if c['liquid'] else M[0][3] if len(M)==1 and M[0][4]=='L' else None
        for k,l in(('regular',5e5),('technology',5e5),('tankGround',1e6)):
            w=None if v is None else 'yes' if v>=l else 'no'
            if w and W[k]!=w:bad1[k,f].append((w,c))
    if f in(1,3,13):
        ex=f==13 and c['gen'] in('burner','fill','hydraulic','mine');l=500000 if f==3 else 3000
        w='no*' if ex else 'yes' if four>=l else 'no'
        if w=='yes' and W['brigade']=='no' or w!='yes' and W['brigade']=='yes':bad1['자체소방대',f].append((w,c))
    # 수수료
    def r(t):return next(v for k,v in t if N<=k)
    fee={1:lambda:20000 if N>=1000 else r([(10,40000),(50,50000),(100,65000),(200,75000),(9e99,90000)]),2:lambda:r([(10,20000),(50,25000),(100,40000),(200,50000),(9e99,65000)]),
     4:lambda:25000,5:lambda:r([(100,25000),(9e99,40000)]),6:lambda:15000,7:lambda:25000,8:lambda:15000,10:lambda:60000,11:lambda:r([(20,30000),(9e99,40000)]),12:lambda:25000}
    fee[13]=fee[1]
    if f==3:
        w=r([(100,20000),(10000,25000),(9e99,40000)]) if v is None or v<5e5 else next(x for k,x in[(1e6,60000),(5e6,80000),(1e7,100000),(5e7,120000),(1e8,140000),(9e99,160000)] if v<k)
    elif f==9:w=None
    else:w=fee[f]()
    if w and not c['fee'].startswith(f'{w:,}원') or w and not c['fee2'].startswith(f'{w//2:,}원'):bad1['수수료',f].append((w,c))
print(len(D),'건 비교')
for k,v in bad1.items():
    print(k,len(v));w,c=v[0];print('   기대',w,json.dumps({x:c[x] for x in('mats','cond','gen','buried','liquid','total','level','fee')},ensure_ascii=False)[:600]);print('   앱',json.dumps({**{x:c['rows'].get(x) for x in('소화설비','경보설비','보유공지','피뢰설비')},**c['duty']},ensure_ascii=False)[:700])

with sync_playwright() as p:
    g=p.chromium.launch().new_page();g.goto(U);g.wait_for_timeout(300)
    H=set(g.evaluate("Object.keys(HOLIDAYS)"))
    off=lambda d:d.weekday()>4 or d.isoformat() in H
    D=dt.timedelta(1);n=bad=0
    days=[dt.date(2026,3,1)+D*i for i in range(640)]
    T=[(-1,),(30,),(14,),(-14,),(30,),(14,),(30,)]
    R=g.evaluate("d=>d.map(x=>[0,1,2,3,4,5,6].map(i=>[false,true].map(m=>filingCalc(i,x,m).date||'')))",[d.isoformat() for d in days])
    for d,r in zip(days,R):
        for i,(t,) in enumerate(T):
            for m in(0,1):
                e=d+D*t-(D if m and t>0 else 0*D)
                while off(e):e+=D if t>0 else -D
                n+=1
                if r[i][m]!=e.isoformat():bad+=1;print('기한',d,i,m,r[i][m],e) if bad<5 else 0
    # 민원 처리기간: 즉시 3근무시간, 5일 이하 8시간×일, 6일 이상 첫날 포함 일 단위
    random.seed(7);C=[(random.choice(days).isoformat()+'T%02d:%02d'%(random.randrange(24),random.choice([0,15,30,59])),k) for _ in range(4000) for k in(0,1,3,4,5,10,15,30)]
    R=g.evaluate("c=>c.map(([s,k])=>{const r=processingCalc(s,k);return [r.date||'',r.time||'']})",C)
    for (s,k),(rd,rt) in zip(C,R):
        t=dt.datetime.fromisoformat(s);n+=1
        if k>5:
            d=t.date();left=k
            while True:
                if not off(d):
                    left-=1
                    if left==0:break
                d+=D
            ok=rd==d.isoformat()
        else:
            need=180 if k==0 else k*480;cur=t
            while True:
                mm=cur.hour*60+cur.minute
                if off(cur.date()) or mm>=1080:cur=dt.datetime.combine(cur.date()+D,dt.time(9));continue
                if mm<540:cur=cur.replace(hour=9,minute=0);continue
                if 720<=mm<780:cur=cur.replace(hour=13,minute=0);continue
                end=720 if mm<720 else 1080;use=min(end-mm,need);need-=use;cur+=dt.timedelta(minutes=use)
                if need==0:break
            ok=(rd,rt)==(cur.date().isoformat(),cur.strftime('%H:%M'))
        if not ok:bad+=1;print('처리',s,k,rd,rt) if bad<10 else 0
    # 과징금·탱크검사 수수료·운반 혼재·보관 혼재·소량위험물
    def sur(f,N,day):
        t=[30,100,500,1000,2000] if f in(1,10,11,12,13) else [50,100,1000,10000,100000]
        i=next((i for i,x in enumerate(t) if N<=x),5);return min(200000000,[30000,100000,400000,600000,800000,1000000][i]*day)
    for f in range(1,14):
        for N in(1,30,31,50,51,100,101,500,501,1000,1001,2000,2001,10000,10001,100000,100001):
            for day in(10,15,30,60,90):
                v=g.evaluate("""([f,N,d])=>{const c=makeCase('enforce');c.facility=String(f);c.materials=[];c.manualRatio=String(N);return surcharge(c,d)?.total}""",[f,N,day]);n+=1
                if v!=sur(f,N,day):bad+=1;print('과징금',f,N,day,v,sur(f,N,day))
    import math
    for L in(50,100,101,9999,10000,10001,20000,20001,30000,30001,499999,500000,500001,999999,1000000,1000001,1100000,1100001,3000000,90000000):
        a=10000 if L<=1e4 else 20000 if L<=5e5 else 50000 if L<1e6 else min(1500000,350000+21000*math.ceil((L-1e6)/1e5))
        b=10000 if L<=100 else 20000 if L<=1e4 else 30000 if L<=2e4 else min(1500000,30000+10000*math.ceil((L-2e4)/1e4))
        for f in(3,5):
            v=g.evaluate("([f,L])=>{const c=makeCase('tanktest');c.facility=String(f);c.liquid=String(L);c.materials=[{mid:'34',d:'1000',q:String(L)}];c.samePlace='yes';return tankTestFee(hintContext(c))}",[f,L]);n+=1
            m=[int(x.replace(',','')) for x in re.findall(r'([\d,]{5,})원',v)]
            if m!=([a,b] if f==3 else [b]):bad+=1;print('탱크검사',f,L,v,a,b)
    OK={(1,6),(2,4),(2,5),(3,4),(4,5)}
    for a in range(1,7):
        for b in range(1,7):
            n+=1
            if g.evaluate("([a,b])=>moveOk(a,b)",[a,b])!=(a==b or (min(a,b),max(a,b)) in OK):bad+=1;print('운반',a,b)
    M=g.evaluate("MATERIALS.map(m=>[m.id,m.group,m.options[0]])")
    R=g.evaluate("""()=>{const o=[];for(const fac of ['2','3','8'])for(const a of MATERIALS)for(const b of MATERIALS)for(const ka of ['yes','no','p','al','n','o'])for(const kb of ['yes','no','p','al','n','o']){const mk=(m,k)=>({no:Number(m.id),g:Number(m.group[1]),k});o.push([fac,+a.id,ka,+b.id,kb,mixPair(mk(a,ka),mk(b,kb),fac).s])}return o}""")
    gr={int(i):int(x[1]) for i,x,_ in M}
    for fac,a,ka,b,kb,s in R:
        if gr[a]>gr[b]:a,ka,b,kb=b,kb,a,ka
        A,B=gr[a],gr[b];ph=lambda i,k:i==23 or i==29 and k=='p';al=lambda i,k:i in(21,22) or i==29 and k=='al';op=lambda i,k:i==40 or i==50 and k=='yes'
        if A==B:
            w='no' if A==3 and ph(a,ka)!=ph(b,kb) else 'same'
        elif fac=='3':w='no'
        else:
            ok=(A,B)==(1,5) and not(a in(4,10) and ka=='yes') or (A,B)==(1,6) or (A,B)==(1,3) and ph(b,kb) or (A,B)==(2,4) and a==18 or (A,B)==(3,4) and al(a,ka) and kb=='al' or (A,B)==(4,5) and ka=='o' and op(b,kb)
            w='gap' if ok else 'no'
        n+=1
        if s!=w:bad+=1;print('보관',fac,a,ka,b,kb,s,w) if bad<20 else 0
    for i,x,d in M:
        for q in(.1,.19,.2,.5,.99,1,1.01):
            v=g.evaluate("([m,d,q])=>{const c=makeCase('minor');c.samePlace='yes';c.materials=[{mid:m,d:String(d),q:String(q),confirm:true}];return minorLevel(c)}",[i,d,round(d*q,4)]);n+=1
            if v!=('over' if q>=1 else 'small' if q>=.2 else 'under'):bad+=1;print('소량',i,q,v)
    print('비교',n,'건, 불일치',bad)

sys.exit(1 if sum(map(len,bad1.values())) or bad else 0)

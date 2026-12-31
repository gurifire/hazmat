"""law_update.py 검사. 실제 API 응답과 같은 XML 구조로 만든 가상의 개정본을 쓴다(실제 개정 아님)."""
import json, os, tempfile, shutil, sys
import xml.etree.ElementTree as ET
from pathlib import Path
from xml.sax.saxutils import escape
import law_update as U
R0=Path(__file__).resolve().parent; BASE=U.load_base(); REFS=json.loads((R0/'law-refs.json').read_text())
U.SNAP=Path(tempfile.mkdtemp())
ART={
 'L':{'5':('위험물의 저장 및 취급의 제한','① 지정수량 이상의 위험물을 저장소가 아닌 장소에서 저장하여서는 아니된다.\n② 1. 시ㆍ도의 조례가 정하는 바에 따라 관할소방서장의 승인을 받아 지정수량 이상의 위험물을 90일 이내의 기간동안 임시로 저장 또는 취급하는 경우'),
  '6':('위험물시설의 설치 및 변경 등','② 제조소등의 위치ㆍ구조 또는 설비의 변경없이 품명ㆍ수량 또는 지정수량의 배수를 변경하고자 하는 자는 변경하고자 하는 날의 1일 전까지 행정안전부령이 정하는 바에 따라 시ㆍ도지사에게 신고하여야 한다. <개정 2017. 7. 26.>'),
  '10':('제조소등 설치자의 지위승계','③ 제1항 또는 제2항의 규정에 따라 제조소등의 설치자의 지위를 승계한 자는 행정안전부령이 정하는 바에 따라 승계한 날부터 30일 이내에 시ㆍ도지사에게 그 사실을 신고하여야 한다.'),
  '11':('제조소등의 폐지','제조소등의 관계인은 제조소등의 용도를 폐지한 날부터 14일 이내에 시ㆍ도지사에게 신고하여야 한다.'),
  '11의2':('제조소등의 사용 중지 등','② 제조소등의 관계인은 제조소등의 사용을 중지하거나 중지한 제조소등의 사용을 재개하려는 경우에는 해당 제조소등의 사용을 중지하려는 날 또는 재개하려는 날의 14일 전까지 신고하여야 한다.'),
  '15':('위험물안전관리자','② 안전관리자를 해임하거나 안전관리자가 퇴직한 때에는 해임하거나 퇴직한 날부터 30일 이내에 다시 안전관리자를 선임하여야 한다.\n③ 안전관리자를 선임한 경우에는 선임한 날부터 14일 이내에 신고하여야 한다.'),
  '18':('정기점검 및 정기검사','② 제1항에 따라 정기점검을 한 제조소등의 관계인은 점검을 한 날부터 30일 이내에 점검결과를 시ㆍ도지사에게 제출하여야 한다.'),'14':('유지관리','제조소등의 관계인은 기술기준에 적합하도록 유지ㆍ관리하여야 한다.')},
 'E':{'6':('제조소등의 설치 및 변경의 허가','3. 다음 각 목의 제조소등은 해당 목에서 정한 사항에 대하여 기술원의 기술검토를 받을 것\n가. 지정수량의 1천배 이상의 위험물을 취급하는 제조소 또는 일반취급소: 구조ㆍ설비에 관한 사항\n나. 옥외탱크저장소(저장용량이 50만 리터 이상인 것만 해당한다) 또는 암반탱크저장소'),
  '8':('탱크안전성능검사의 대상이 되는 탱크 등','1. 기초ㆍ지반검사: 옥외탱크저장소의 액체위험물탱크 중 그 용량이 100만리터 이상인 탱크'),
  '15':('예방규정','① 법 제17조제1항에서 “대통령령으로 정하는 제조소등”이란 다음 각 호의 어느 하나를 말한다.\n1. 지정수량의 10배 이상의 위험물을 취급하는 제조소\n2. 지정수량의 100배 이상의 위험물을 저장하는 옥외저장소\n3. 지정수량의 150배 이상의 위험물을 저장하는 옥내저장소\n4. 지정수량의 200배 이상의 위험물을 저장하는 옥외탱크저장소\n5. 암반탱크저장소\n6. 이송취급소\n7. 지정수량의 10배 이상의 위험물을 취급하는 일반취급소. 다만, 제4류 위험물(특수인화물을 제외한다)만을 지정수량의 50배 이하로 취급하는 일반취급소(제1석유류ㆍ알코올류의 취급량이 지정수량의 10배 이하인 경우에 한한다)로서 다음 각 목의 어느 하나에 해당하는 것을 제외한다.\n② 법 제17조제4항에서 "대통령령으로 정하는 제조소등"이란 제1항에 따른 제조소등 가운데 저장 또는 취급하는 위험물의 최대수량의 합이 지정수량의 3천배 이상인 제조소등을 말한다. <신설 2024. 7. 2.>'),
  '17':('정기검사의 대상인 제조소등','법 제18조제3항에서 “대통령령으로 정하는 제조소등”이란 액체위험물을 저장 또는 취급하는 50만리터 이상의 옥외탱크저장소를 말한다. <개정 2017. 12. 29., 2021. 10. 19.>'),
  '18':('자체소방대를 설치하여야 하는 사업소','② 1. 제1항제1호에 해당하는 경우: 제조소 또는 일반취급소에서 취급하는 제4류 위험물의 최대수량의 합이 지정수량의 3천배 이상\n2. 제1항제2호에 해당하는 경우: 옥외탱크저장소에 저장하는 제4류 위험물의 최대수량이 지정수량의 50만배 이상')},
 'R':{'28':('제조소의 기준','법 제5조제4항에 따른 기준은 별표 4와 같다.'),'64':('정기점검의 횟수','제조소등의 관계인은 연 1회 이상 정기점검을 실시하여야 한다.')}}
def annex1():
    rows=[];i=0;last=''
    for k,b in BASE['values'].items():
        if not k.startswith('mat.'):continue
        if k=='mat.51':rows.append('│제6류 산화성 액체│')
        n=b['label'].split(' · ')[1];q=f"{b['v']:,}"+('킬로그램' if b['unit']=='kg' else '리터');i+=1
        if n.startswith('제') and '석유류' in n and '용성' in n:
            h,c=n.split(' ',1);rows.append(('│%d. %s │%s │%s│' if h!=last else '│ │%s │%s│')%((i,h,c,q) if h!=last else (c,q)));last=h
        else:rows.append(f'│{i}. {n} │{q} │')
    return '■ 위험물안전관리법 시행령 [별표 1] <개정 2024. 4. 30.>\n┌──┬──┐\n'+'\n├──┼──┤\n'.join(rows)+'\n└──┴──┘'
def law_xml(arts,annex):
    x='<법령><조문><조문단위><조문번호>1</조문번호><조문여부>전문</조문여부><조문내용>제1장 총칙</조문내용></조문단위>'
    for no,(t,b) in arts.items():
        n,_,g=no.partition('의');hang=''.join(f'<항><항번호></항번호><항내용>{escape(l)}</항내용></항>' for l in b.split('\n'))
        x+=f'<조문단위><조문번호>{n}</조문번호>'+(f'<조문가지번호>{g}</조문가지번호>' if g else '')+f'<조문여부>조문</조문여부><조문제목>{t}</조문제목><조문내용>제{no}조({t})</조문내용>{hang}</조문단위>'
    x+='</조문><별표>'
    for (cls,no),(t,b) in annex.items():
        n,_,g=no.partition('의');x+=f'<별표단위><별표번호>{n.zfill(4)}</별표번호><별표가지번호>{(g or "0").zfill(2)}</별표가지번호><별표구분>{cls}</별표구분><별표제목>{t}</별표제목><별표내용><![CDATA[{b}]]></별표내용></별표단위>'
    return x+'</별표></법령>'
FORMS={('서식',b['part'].split()[1]):(b['label'],f"처리기간 │ {b['v']}일") for k,b in BASE['values'].items() if k.startswith('proc.')}
class Fake:
    """versions: {법령: {시행일: (조문, 별표)}}"""
    hear='20'
    def __init__(s,extra=None,drop=()):
        s.v={k:{BASE['dates'][k]:(ART.get(k,{'1':('목적','목적'),'2':('정의','정의'),'19':('처리기간','5일 이하는 시간 단위로 계산한다.')}),{('별표','1'):('위험물 및 지정수량',annex1())} if k=='E' else FORMS if k=='R' else {})} for k in U.NAMES}
        for k,vs in (extra or {}).items():s.v[k].update(vs)
        for k in drop:s.v[k].pop(BASE['dates'][k])
    def get(s,path,**p):
        if path=='lawSearch.do':
            if p['query']==U.WATCH[0][0]:return ET.fromstring('<R><law><자치법규명>'+p['query']+'</자치법규명><자치법규일련번호>1999999</자치법규일련번호><시행일자>20230101</시행일자><공포일자>20230101</공포일자></law></R>')
            k=next(k for k,n in U.NAMES.items() if n==p['query']);t,row,name,seq=U.FIELDS[U.KIND.get(k,'law')]
            return ET.fromstring('<R>'+''.join(f'<{row[3:]}><{name}>{U.NAMES[k]}</{name}><{seq}>{list(U.NAMES).index(k)*1000+i}</{seq}><시행일자>{e.replace("-","")}</시행일자><공포일자>20260101</공포일자></{row[3:]}>' for i,e in enumerate(sorted(s.v[k])))+'</R>')
        if p.get('MST')=='1999999':return ET.fromstring('<L><조문><조><조내용>제1조(목적) 목적</조내용></조><조><조내용>제4조(요청) 청문을 실시하려는 날의 '+Fake.hear+'일 전까지 요청</조내용></조></조문></L>')
        if p.get('MST')=='1914049':return ET.fromstring('<L><조문><조><조내용>제1조(목적) 목적</조내용></조><조><조내용>제11조(임시저장) 종전</조내용></조></조문></L>')
        n=int(p.get('MST') or p.get('ID'));k=list(U.NAMES)[n//1000];a,b=s.v[k][sorted(s.v[k])[n%1000]]
        if U.KIND.get(k)=='ordin':return ET.fromstring('<L><조문>'+''.join(f'<조><조내용>제{x}조({t}) {escape(c)}</조내용></조>' for x,(t,c) in a.items())+'</조문></L>')
        if U.KIND.get(k)=='admrul':return ET.fromstring('<A>'+''.join(f'<조문내용>제{x}조({t}) {escape(c)}</조문내용>' for x,(t,c) in a.items())+'</A>')
        return ET.fromstring(law_xml(a,b))
def run(extra=None,drop=()):
    shutil.rmtree(U.SNAP,ignore_errors=True);return U.analyse(Fake(extra,drop),BASE,REFS,'2026-12-24')
def edit(k,no,*subs):
    a=dict(ART[k]);t,b=a[no]
    for x,y in subs:assert x in b,x;b=b.replace(x,y)
    a[no]=(t,b);return a
A1={('별표','1'):('위험물 및 지정수량',annex1())}
res=[]
def test(n,ok):res.append({'name':n,'pass':bool(ok)});print('' if ok else 'FAIL '+n,end='' if ok else '\n')
def one(d,p):return next((c for c in d['changes'] if c['part']==p),{}).get('kind')
d,notes=run();test('기준 시행본에서 값 71개 모두 앱과 일치, 개정 없음',not [n for n in notes if '비교 불가' not in n] and not d['changes'] and not d['values'])
d,_=run({'E':{'2027-03-01':(edit('E','15',('10배 이상의 위험물을 취급하는 제조소','20배 이상의 위험물을 취급하는 제조소')),A1)}})
test('배수 변경: 자동 반영, 바뀐 값 1개만',one(d,'제15조')=='auto' and d['values']==[{'key':'prevent.1','from':'2027-03-01','v':20}])
d,_=run({'E':{'2027-03-01':(edit('E','17',('50만리터','30만리터')),A1)}});test('만 단위 용량 변경: 자동 반영',d['values']==[{'key':'regular','from':'2027-03-01','v':300000}])
d,_=run({'E':{'2027-03-01':(edit('E','15',('5. 암반탱크저장소','5. 암반탱크저장소\n5의2. 지정수량의 20배 이상의 위험물을 저장하는 옥내탱크저장소')),A1)}});test('대상 시설 추가: 판정 보류',one(d,'제15조')=='hold' and not d['values'])
d,_=run({'E':{'2027-03-01':(edit('E','17',('50만리터 이상의','50만리터 초과의')),A1)}});test('이상→초과: 판정 보류',one(d,'제17조')=='hold')
d,_=run({'E':{'2027-03-01':(edit('E','17',('를 말한다. <개정 2017. 12. 29., 2021. 10. 19.>','로 한다. <개정 2027. 3. 1.>')),A1)}});test('문구 정비: 판정 유지',one(d,'제17조')=='wording')
d,_=run({'E':{'2027-03-01':(edit('E','17',('2021. 10. 19.>','2021. 10. 19., 2027. 3. 1.>')),A1)}});test('개정 표시만 바뀌면 개정으로 보지 않음',not d['changes'])
d,_=run({'E':{'2027-03-01':(edit('E','15',('법 제17조제4항','법 제17조제5항'),('10배 이상의 위험물을 취급하는 제조소','20배 이상의 위험물을 취급하는 제조소')),A1)}});test('앱이 모르는 숫자도 함께 바뀌면 보류',one(d,'제15조')=='hold' and not d['values'])
d,_=run({'E':{'2027-03-01':(edit('E','15',('10배 이상의 위험물을 취급하는 제조소','9천배 이상의 위험물을 취급하는 제조소')),A1)}});test('비정상적으로 큰 변화: 보류',one(d,'제15조')=='hold')
B1={('별표','1'):('위험물 및 지정수량',annex1().replace('│2,000리터 │','│3,000리터 │',1).replace('│비수용성액체 │1,000리터│','│비수용성액체 │1,500리터│'))}
d,_=run({'E':{'2027-03-01':(ART['E'],B1)}});test('지정수량 표 변경: 자동 반영',one(d,'별표 1')=='auto' and [x['v'] for x in d['values']]==[1500])
d,_=run({'L':{'2027-05-01':(edit('L','11',('14일','20일')),{})},'R':{'2027-06-01':(ART['R'],{**FORMS,('서식','29'):('용도폐지','처리기간 │ 3일')})}})
test('신고기한·민원 처리기간 변경: 자동 반영',{(x['key'],x['from'],x['v']) for x in d['values']}=={('dl.2','2027-05-01',20),('proc.closure','2027-06-01',3)})
d,_=run({'R':{'2027-06-01':({**ART['R'],'28':('제조소의 기준','법 제5조제4항에 따른 기준은 별표 4의2와 같다.')},FORMS)}});test('판정에 쓰지 않는 조문: 원문 확인 알림',one(d,'제28조')=='notice')
e1=edit('E','17',('50만리터','30만리터'));e2={**e1,'17':(e1['17'][0],e1['17'][1].replace('30만','20만'))}
d,_=run({'E':{'2027-03-01':(e1,A1),'2028-01-01':(e2,A1)}});test('연속 개정: 시행일별로 각각 반영',[(x['from'],x['v']) for x in d['values']]==[('2027-03-01',300000),('2028-01-01',200000)])
d,_=run({'E':{'2027-03-01':(edit('E','17',('이상의','초과의')),A1),'2028-01-01':(edit('E','17',('이상의','초과의'),('50만','20만')),A1)}});test('보류된 조문은 이후 개정도 보류',[c['kind'] for c in d['changes']]==['hold','hold'] and not d['values'])
real={k:sorted((R0/'law_snapshots').glob(k+'-'+BASE['dates'][k]+'-*.json')) for k in ('L','E','R')}
if all(real.values()):
    txt={k:json.loads(v[-1].read_text()) for k,v in real.items()};miss=[k for k,y in BASE['values'].items() if (U.read(k,y,txt[y['law']].get(y['part'],{}).get('x','')) or [None])[0]!=y['v']]
    test('실제 법령 원문에서 기준값 71개 모두 앱과 일치',not miss);print('원문 불일치:',miss) if miss else None
wrong=json.loads(json.dumps(BASE));wrong['values']['regular']['v']=400000
shutil.rmtree(U.SNAP,ignore_errors=True);d,n=U.analyse(Fake({'E':{'2027-03-01':(edit('E','17',('50만','30만')),A1)}}),wrong,REFS,'2026-12-24');test('앱 값이 원문과 다르면 자동 반영하지 않고 알림',one(d,'제17조')=='hold' and any('정기검사' in x for x in n))
d,n=run({'E':{'2027-03-01':(ART['E'],A1)}},drop=['E']);test('비교할 기준본이 없으면 판정 조문 보류',one(d,'제15조')=='hold' and n)
d,_=run({'N':{'2028-01-01':({'1':('목적','목적'),'12':('특례','특례 변경'),'10':('승인','승인 변경')},{})}});test('조례 조문 변경 알림',one(d,'제12조')=='notice' and one(d,'제10조')=='notice')
class Bad(Fake):
    def get(s,path,**p):
        if path=='lawService.do':raise U.Fail('x')
        return super().get(path,**p)
d,_=run({'E':{'2027-03-01':(edit('E','17',('50만','30만')),A1)}});c=next(c for c in d['changes'] if c['part']=='제17조')
test('신구대비표용 조문: 띄어쓰기 유지, 개정 이력 표시 제거, 제목과 본문 분리',c['new'].split('\n')[0].startswith('제17조(') and '30만리터 이상의' in c['new'] and '<개정' not in c['new'] and '50만리터' in c['old'] and U.tidy(['제5조(제한) 본문','① 가\n 나 <개정 2020. 1. 1.>','1. 다\n  가. 라'])=='제5조(제한)\n본문\n① 가 나\n1. 다\n가. 라')
tmp=Path(tempfile.mkdtemp());shutil.copytree(R0/'src',tmp/'src');shutil.copy(R0/'law-refs.json',tmp);(tmp/'hazmat-law.json').write_text('{"keep":1}')
U.ROOT,U.OUT,U.STATUS,U.SNAP=tmp,tmp/'hazmat-law.json',tmp/'s.json',tmp/'snap';os.environ['LAW_API_OC']='SECRETKEY';U.Api=lambda oc:Bad()
try:U.main();code=0
except SystemExit as e:code=e.code
test('조회 실패 시 기존 자료 유지, 인증값 비노출',code and U.OUT.read_text()=='{"keep":1}' and 'SECRETKEY' not in str(code))
U.Api=lambda oc:Fake({'E':{'2027-03-01':(edit('E','17',('50만','30만')),A1)}});os.environ['NOTICE']=str(tmp/'n.md');U.main();first=(tmp/'n.md').read_text();(tmp/'n.md').unlink();U.main()
test('종전 조례 고정본 저장',json.loads((U.SNAP/'O-2024-03-20-1914049.json').read_text())['제11조']['x'].endswith('종전'))
test('알림은 새 개정에 한 번만',('정기검사' in first) and not (tmp/'n.md').exists())
class Files(Fake):
    n=0
    def get(s,path,**p):
        r=super().get(path,**p)
        if path=='lawService.do' and p.get('target')=='eflaw':
            Files.n+=1
            for i,b in enumerate(r.iter('별표단위')):
                for tag,v in (('별표서식파일링크',f'/LSW/flDownload.do?flSeq={100+i}'),('별표서식PDF파일링크',f'/LSW/flDownload.do?flSeq={500+i}'),('별표서식이미지파일링크',f'/LSW/flDownload.do?flSeq={700+i}'),('별표서식이미지파일링크',f'/LSW/flDownload.do?flSeq={900+i}')):ET.SubElement(b,tag).text=v
        return r
n0=U.watch(Fake(),'2026-12-31');Fake.hear='15';n9=U.watch(Fake(),'2026-12-31');Fake.hear='20';test('청문 조례: 20일 문구가 없어지면 알림',n0==[] and len(n9)==1 and '제4조' in n9[0])
fs,of=U.form_files(Files(),{},'2026-12-24');n1=Files.n;fs2,_=U.form_files(Files(),{'files':fs,'filesOf':of},'2026-12-24')
test('별표·서식 파일 번호: 한글·PDF·이미지 구분, 시행본이 같으면 다시 읽지 않음',fs['E|별표 1']==[100,500] and 'R|서식 22' in fs and fs2==fs and Files.n==n1)
# 새 시행본의 찾기 글: 받은 원문으로 만든 가상의 개정본에서 달라진 조문만 골라야 한다
import make_lawmore as M, copy
raw=json.loads(next((R0/'law_snapshots/full').glob('R-*.json')).read_text());new=copy.deepcopy(raw);same=M.convert('R',copy.deepcopy(raw))
new['제28조']['x'][0]=new['제28조']['x'][0].replace('별표 4와 같다','별표 4와 같이 한다');del new['제29조'];b8=new['별표 8']['x'][0];new['별표 8']['x'][0]=b8.replace('수평거리 10m','수평거리 20m',1);new['제99조']={'t':'새 조문','x':['제99조(새 조문) 새로 만든다.']}
new['별표 17']['x'][0]=new['별표 17']['x'][0].replace('건조사                  │  │  │○│','건조사                  │  │   ○│',1);new['서식 1']['x'][0]+='\n새 칸';cur=M.convert('R',new);d=M.differ(same[0],cur[0])
test('새 시행본 글: 같은 원문이면 달라진 것이 없음',M.differ(M.ALL['R'][0],same[0])=={} and M.differ(M.ALL['R'][1],same[1])=={})
test('새 시행본 글: 달라진 조문·별표·서식만, 삭제는 빈 글',b8!=new['별표 8']['x'][0] and set(d)=={'제28조','제29조','제99조','별표 8','별표 17'} and d['제29조']=='' and '수평거리 20m' in d['별표 8'] and list(M.differ(same[1],cur[1]))==['서식 1'])
test('새 시행본 글: 모양이 어긋난 적응성 표는 표로 싣지 않음',not any(l.startswith('⊞') and '대상물 구분' in l for l in d['별표 17'].split('\n')))
ok=sum(x['pass'] for x in res);(R0/'test-law-results.json').write_text(json.dumps({'passed':ok,'total':len(res),'results':res},ensure_ascii=False,indent=2));print(ok,'/',len(res));sys.exit(ok!=len(res))

"""실제 Chromium 클릭·입력 검사. 실행: python test-browser.py [스크린샷 폴더]"""
import json,re,sys
from pathlib import Path
from urllib.parse import unquote
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
url=next(root.glob('위험물*_V*.html')).as_uri();shots=Path(sys.argv[1]) if len(sys.argv)>1 else None
res=[]
CON="""()=>{const P=s=>{const m=s.match(/[\\d.]+/g).map(Number);return m.length<4?[...m,1]:m},L=c=>{const f=c.slice(0,3).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*f[0]+.7152*f[1]+.0722*f[2]};const out=[];
document.querySelectorAll('body *').forEach(e=>{if(e.textContent.trim()==='/'||!e.offsetParent||![...e.childNodes].some(n=>n.nodeType==3&&n.data.trim())||e.closest('.hero,option,script,style,[aria-hidden=true]'))return;let b=e,bg=null;while(b){const c=getComputedStyle(b),q=P(c.backgroundColor);if(c.backgroundImage.includes('gradient')&&b.tagName!='SELECT')return;if(q[3]>=.99){bg=q;break}b=b.parentElement}
if(!bg)return;const f=P(getComputedStyle(e).color),a=L(f),z=L(bg),r=(Math.max(a,z)+.05)/(Math.min(a,z)+.05);if(r<4.5)out.push(r.toFixed(1)+' '+e.tagName+'.'+String(e.className).slice(0,30)+' '+e.textContent.trim().slice(0,24))});return [...new Set(out)]}"""
def dlw(g):
    with g.expect_download() as d:g.click('#installBody a[download$=".html"]')
    return d.value
def test(name,fn):
    try:v=fn();ok=v is None or bool(v);err='' if ok else repr(v)
    except Exception as e:ok,err=False,str(e).split('\n')[0]+repr(e)[:160]
    res.append({'name':name,'pass':ok,**({} if ok else {'error':err})})
    if not ok:print('FAIL',name,err)
with sync_playwright() as p:
    b=p.chromium.launch();errs=[]
    def page(w,h,ctx=None,**k):
        c=ctx or b.new_context(viewport={'width':w,'height':h},locale='ko-KR',timezone_id='Asia/Seoul',accept_downloads=True,**k);g=c.new_page();g.set_default_timeout(4000)
        g.on('pageerror',lambda e:errs.append(str(e)));g.on('console',lambda m:errs.append(m.text) if m.type=='error' and 'gurifire.github.io' not in m.text and 'ERR_' not in m.text else None);g.on('dialog',lambda d:d.accept())
        g.goto(url);g.wait_for_timeout(250);return c,g
    c,g=page(1440,900);J=g.evaluate
    A=lambda a,x='':g.click(f'main [data-action="{a}"]{x}')
    test('홈: 새 검토 시작 버튼',lambda:(A('new-menu'),J("state.view")=='tasks')[-1])
    test('홈: 사용설명서와 현황 3칸, 높이 같음, 판단 지원에는 설명서 없음',lambda:(g.click('#nav [data-view=home]'),J("(()=>{const a=[...document.querySelectorAll('.desk-status>.stat')];return a.length===4&&a[0].dataset.view==='manual'&&new Set(a.map(x=>x.offsetHeight)).size===1&&!document.querySelector('.desk-tiles [data-view=manual],.desk-status [data-filter=fix]')})()") and (g.click('.stat-man'),J("state.view")=='manual')[-1])[-1])
    test('홈: 현황 3칸 누르면 골라 보기',lambda:all((g.click('#nav [data-view=home]'),A('case-filter',f'[data-filter={k}]'),J("state.caseFilter")==k)[-1] for k in ('open','soon','done')))
    ids=J("TASKS.map(t=>t.id)")
    def each(i):
        g.click('#nav [data-view=cases]');A('new-menu');A('new-case',f'[data-id="{i}"]')
        fac=J("i=>!!T(i).facility",i)
        if g.locator('main .step').count()!=(4 if fac else 3):return False
        for s in ((1,2,3,0) if fac else (2,3,0)):
            g.click(f'main .step[data-step="{s}"]')
            if J("state.step")!=s or 'undefined' in g.inner_text('main') or 'NaN' in g.inner_text('main'):return False
        return J("active().task")==i
    for i in ids:test('업무 단계 이동: '+J(f"T('{i}').name"),lambda i=i:each(i))
    test('업무 검색',lambda:(g.click('#nav [data-view=cases]'),A('new-menu'),g.fill('#taskSearch','지위승계'),g.locator('.taskcard').count()==1)[-1])
    def calc():
        g.click('#nav [data-view=calc]');A('add-material');g.select_option('[data-mat=mid]',label='제1석유류 비수용성액체')
        q=g.locator('[data-mat=q]');q.click();q.type('600000');g.select_option('[data-field=facility]','3')
        return '3,000 배' in g.inner_text('#ratioResult')
    test('품목 추가·수량 타이핑·3,000배 합산',calc)
    test('탱크 1기 60만L: 기초·지반검사 비대상, 정기검사 대상',lambda:J("[dutyStatus(state.standalone,'tankGround'),dutyStatus(state.standalone,'regular')].join()")=='no,yes')
    def two():
        A('add-material');g.select_option('[data-field=samePlace]','yes');g.locator('[data-mat=mid]').nth(1).select_option(label='제2석유류 비수용성액체');g.locator('[data-mat=q]').nth(1).fill('600000')
        return J("[dutyStatus(state.standalone,'tankGround'),dutyStatus(state.standalone,'regular')].join()")
    test('탱크 2품목 합계 120만L: 대상 확정 대신 추가 확인',lambda:two()=='unknown,unknown')
    test('탱크 1기 용량 직접 입력 시 판정',lambda:(g.click('.manual-override summary'),g.fill('[data-field=liquid]','600000'),J("[dutyStatus(state.standalone,'tankGround'),dutyStatus(state.standalone,'regular')].join()")=='no,yes')[-1])
    test('관련 업무로 품목 복사',lambda:(g.locator('main .route-link').first.click(),J("state.view=='case'&&active().materials.length==2"))[-1])
    def tools():
        g.click('#nav [data-view=tools]')
        for t in ('ratio','temp','processing','deadline'):
            A('tool-tab',f'[data-tab={t}]')
            if J("state.tools")!=t:return False
        g.select_option('[data-tool=deadline]','2');g.fill('[data-tool=date]','2026-12-11');g.locator('[data-tool=date]').dispatch_event('change');return '2026-12-28' in g.inner_text('main')
    test('기한 탭 4개, 폐지일 12.11.→12.28. (성탄절·주말 순연)',tools)
    def quick():
        J("state.standalone=blankCalc();state.tools='ratio';go('tools')");A('add-material');g.locator('[data-mat=mid]').first.select_option(label='제2석유류 비수용성액체');g.locator('[data-mat=q]').first.fill('5000');ok='5 배' in g.inner_text('#ratioResult')
        A('tool-tab','[data-tab=temp]');g.fill('[data-tool=start]','2026-12-24');g.locator('[data-tool=start]').dispatch_event('change');g.fill('[data-tool=period]','90');g.locator('[data-tool=period]').dispatch_event('change')
        return ok and '2027-03-23' in g.inner_text('main')
    test('계산기: 배수 5배, 임시저장 90일 종료일',quick);J("state.tools='deadline';go('tools')")
    test('민원 처리기한: 12.23. 16:00 접수 3일 → 12.29. 16:00',lambda:J("(r=>r.date+' '+r.time)(processingCalc('2026-12-23T16:00',3))")=='2026-12-29 16:00')
    test('2028년 기한은 계산하고 추정값 안내',lambda:(g.fill('[data-tool=date]','2027-12-20'),g.locator('[data-tool=date]').dispatch_event('change'),'2028-01-03' in g.inner_text('main') and '추정값' in g.inner_text('main'))[-1])
    # 확인 상태와 메모
    def chk():
        J("newCase('enforce')");ok=g.locator('.step').count()==3
        g.select_option('[data-field=disposition]','행정처분');g.select_option('[data-field=violation]','a1');g.select_option('[data-field=degree]','2');ok=ok and '사용정지 60일' in g.inner_text('#penaltyBox')
        g.select_option('[data-field=facility]','10');g.fill('[data-field=manualRatio]','250');ok=ok and '24,000,000원' in g.inner_text('#penaltyBox')
        g.select_option('[data-field=disposition]','과태료');ok=ok and J("active().violation+active().degree")=='';g.select_option('[data-field=violation]','f4');g.select_option('[data-field=degree]','2');ok=ok and '350만원' in g.inner_text('#penaltyBox')
        test('처분 검토: 종류→위반→차수 선택, 금액·과징금 표시',lambda:ok)
        J("window._k=[active().disposition,active().violation,active().degree]");g.select_option('[data-field=disposition]','과징금');g.select_option('[data-field=violation]','a4');g.select_option('[data-field=degree]','1');s1='과징금' in g.inner_text('#penaltyBox') and g.evaluate("[...document.querySelectorAll('[data-field=disposition] option')].filter(o=>!o.disabled).map(o=>o.value).join()")==',행정처분,과징금,시정명령,과태료,벌칙';test('처분 종류에 과징금 선택',lambda:s1);g.select_option('[data-field=disposition]','과태료');g.select_option('[data-field=violation]','f4');g.select_option('[data-field=degree]','2')
        g.click('main .step[data-step="2"]')
        for i in range(5):g.locator('.checkconfirm').nth(i).click()
        g.locator('[data-checknote]').first.fill('현장사진 3매');n=J("progress(active()).done")
        g.click('main .step[data-step="0"]');g.fill('[data-field=facts]','발생 사실 요약');return n==5 and J("progress(active()).done")==5
    test('위반사실 입력해도 확인 5건 유지',chk)
    def none():
        s=g.locator('.checkstatus').first;s.locator('.check-toggle').click();n=s.locator('[data-state=none]');bg=lambda:n.evaluate("e=>getComputedStyle(e).backgroundColor+getComputedStyle(e).borderColor");s.locator('[data-state=fix]').click();g.mouse.move(0,0);g.wait_for_timeout(300);a=bg();n.click();g.mouse.move(0,0);g.wait_for_timeout(300);return n.get_attribute('aria-pressed')=='true' and a!=bg()
    J("window._e=state.active;newCase('closure')");g.click('main .step[data-step="2"]');test('미확인 단추: 누르면 선택 모양으로 바뀜',none);J("state.cases.pop();selectCase(_e)")
    def auto():
        J("window._e=state.active;newCase('install');setField(active(),'facility','2');Object.assign(active(),{samePlace:'yes',materials:[{mid:'31',d:'200',q:'4000',confirm:true}]});checklist(active()).forEach(a=>active().checks[a.id]={status:'ok',note:'메모'});state.step=1;render()")
        n=J("progress(active()).done");g.fill('[data-cond=floor]','200');g.wait_for_timeout(100);a=J("[progress(active()).done,progress(active()).unknown,Object.values(active().checks).every(x=>x.note==='메모')]")
        J("state.step=2;render()");m=g.locator('main .site-again').count();J("state.step=1;render()");g.fill('[data-cond=floor]','');g.wait_for_timeout(100);z=J("progress(active()).done");J("state.cases.pop();selectCase(_e)")
        return (0<a[0]<n and a[1]==0 and a[2] and m==n-a[0] and z==n) or print(n,a,m,z)
    test('조건 변경: 기준이 달라진 항목만 확인을 풀고, 되돌리면 확인도 되돌림',auto)
    n=J("state.cases.length")
    g.wait_for_timeout(500);g.reload();g.wait_for_timeout(250)
    test('새로고침 후 전체 기록·메모·계산값 복원',lambda:J("state.cases.length")==n and J("Object.values(state.cases.at(-1).checks).some(x=>x.note=='현장사진 3매')&&state.standalone.materials.length==1&&state.standalone.materials[0].q=='5000'"))
    g.evaluate("newCase('closure')");g.reload();test('저장 직후 바로 새로고침해도 유실 없음',lambda:J("state.cases.length")==n+1)
    def tab():
        _,h=page(1200,800,c);h.evaluate("newCase('pause')");h.wait_for_timeout(500);v=J("state.cases.length");h.close();return v==n+2
    test('다른 탭에서 추가한 기록 동기화',tab)
    def done():
        J("newCase('closure')");g.click('main .step[data-step="2"]')
        for i in range(g.locator('.checkconfirm').count()):g.locator('.checkconfirm').nth(i).click()
        g.click('main .step[data-step="3"]');A('finish');return J("active().status")=='검토 기록 완료'
    test('전 항목 확인 후 완료 처리',done)
    def dl(sel):
        with g.expect_download() as d:g.click(sel)
        return Path(d.value.path()).read_text()
    def xl():
        import openpyxl,io
        with g.expect_download() as d:g.click('main [data-action=report-xlsx]')
        w=openpyxl.load_workbook(io.BytesIO(Path(d.value.path()).read_bytes()));s=w.worksheets[0];n=J("checklist(active()).length");v=[r for r in s.iter_rows(min_row=4,values_only=True)]
        return d.value.suggested_filename.endswith('.xlsx') and w.sheetnames==['체크리스트','검토 요약','위험물 품목'] and len(v)==n and all(any(x) and 'None' not in str(x[2]) for x in v) and '보완 메모' in str(v) and s.freeze_panes=='A4'
    def left():
        J("newCase('temporary');(c=>{c.facility='8';c.start='2026-12-28';c.period='90';c.samePlace='yes';c.materials=[{mid:'34',d:'1000',q:'20000',confirm:true},{mid:'18',d:'1000',q:'10000',confirm:true}];const L=checklist(c);L.forEach(a=>c.checks[a.id]={status:'ok',note:''});c.checks[L.at(-3).id]={status:'fix',note:'보완 메모'};c.checks[L[1].id]={status:'unknown',note:''}})(active());state.step=3;render()")
        t=g.inner_text('main');a='보완 1건 · 다시 확인 1건' in t and '보완 메모' in t and '3m 이상' in t and '1m 이상 떼어 함께 저장 가능' in t and '검토 현황' not in t and g.locator('main [data-action=finish]').is_disabled()
        g.locator('main [data-action=check-go]').first.click();g.wait_for_timeout(250);q=g.locator('.check.spot');y=q.bounding_box()['y'];a2=J('state.step')==2 and q.count()==1 and 0<y<400
        g.go_back();g.wait_for_timeout(250);return (a and a2 and J('state.step')==3) or print(a,a2,y)
    def minor():
        J("newCase('minor')");g.select_option('[data-field=minorPlace]','otank');g.click('main [data-action=add-material]');g.locator('[data-mat=mid]').first.select_option(label='제2석유류 비수용성액체');g.locator('[data-mat=q]').first.fill('150');a='소량위험물 아님' in g.inner_text('#minorResult')
        g.locator('[data-mat=q]').first.fill('500');b1=g.inner_text('#minorResult').startswith('소량위험물') and '아님' not in g.inner_text('#minorResult');g.click('main [data-work=pipe]');c1=g.locator('main [data-work=pipe]').get_attribute('aria-pressed')=='true' and g.locator('main .step').count()==3
        g.fill('[data-field=basis]','2027-03-01');J('render()');g.select_option('[data-field=minorBuilt]','new');g.fill('[data-field=minorTank]','800');g.click('main .step[data-step="2"]');t=g.inner_text('main');d='두께 2.3mm 이상' in t and '내압시험' in t
        g.locator('main .ref-in').first.click();e=g.locator('#lawDialog').is_visible();g.keyboard.press('Escape');J("state.cases.pop();state.active=state.cases.at(-1)?.id||null");return (a and b1 and c1 and d and e) or print(a,b1,c1,d,e)
    test('소량위험물: 수량에 따라 판정이 바뀌고 저장 방식·작업별 기준 표시',minor)
    def cont():
        J("newCase('inspection');(c=>{c.label='검사A';c.facility='10';c.samePlace='yes';c.materials=[{mid:'31',d:'200',q:'50000',confirm:true}];const L=checklist(c);c.checks[L[9].id]={status:'fix',note:'배수구 막힘'}})(active());state.step=3;render()");n=J('state.cases.length')
        g.click('main [data-action=go-enforce]');g.wait_for_timeout(150);a=J("active().task+active().facility+active().label")=='enforce10검사A 처분' and '배수구 막힘' in g.input_value('[data-field=facts]') and J('state.cases.length')==n+1
        g.go_back();g.wait_for_timeout(200);b=J("state.step")==3 and J("active().task")=='inspection';J("state.cases.splice(-2);state.active=state.cases.at(-1).id");return (a and b) or print(a,b)
    test('소방검사 위반 → 행정처분 검토로 이어가기',cont)
    def site():
        J("newCase('inspection');(c=>{c.facility='1';c.samePlace='yes';c.materials=[{mid:'34',d:'1000',q:'20000',confirm:true}]})(active());state.step=2;render()")
        a=g.locator('#siteTabs [aria-pressed=true]').inner_text().startswith('1. 서류단계');g.locator('.site-item .s-ok').first.click();a=a and '1/' in g.inner_text('#siteTabs')
        g.click('#siteTabs button:nth-child(2)');g.wait_for_timeout(100);it=g.locator('.site-item',has_text='보유공지').first;it.locator('[data-measure]').fill('4')
        b1=it.locator('.s-fix').get_attribute('aria-pressed')=='true' and '1m 부족' in it.locator('.site-verdict').inner_text() and '실측 4m' in g.inner_text('#siteBad');it.locator('textarea').fill('문 앞 <b>');g.wait_for_timeout(100);b1=b1 and '문 앞 <b>' in g.inner_text('#siteBad')
        it.locator('[data-measure]').fill('5');c1=it.locator('.s-ok').get_attribute('aria-pressed')=='true' and '(0)' in g.inner_text('#siteBad');it.locator('[data-measure]').fill('4')
        it.locator('.ref-in').click();d=g.locator('#lawDialog .lawspot').inner_text().startswith('Ⅱ. 보유공지') and '5m 이상' in g.inner_text('#lawDialog .hit');g.click('[data-action=law-text-close]')
        J("checklist(active()).forEach(a=>{const k=active().checks[a.id]||={status:'none',note:''};if(k.status==='none')k.status='ok'});state.step=3;render()");e='부적합 1건' in g.inner_text('main') and '실측 4m' in g.inner_text('main');g.click('main [data-action=finish]');e=e and J("active().status")=='검토 기록 완료'
        J("saveNow()");g.reload();g.wait_for_timeout(300);f1=J("(()=>{const c=state.cases.at(-1)?.task==='inspection'?state.cases.at(-1):state.cases.find(x=>x.task==='inspection'&&x.facility==='1');return Object.values(c.checks).some(x=>x.value==='4')})()")
        return (a and b1 and c1 and d and e and f1) or print(a,b1,c1,d,e,f1)
    test('현장점검: 단계 전환, 실측 판정, 부적합 모아보기, 별표 위치 열기, 완료·새로고침 유지',site)
    def target():
        J("newCase('inspection')");s=g.locator('main [data-field=permitMode]');s.select_option('none');g.click('main [data-action=step][data-step="1"].primary');g.wait_for_timeout(100)
        a=g.locator('main [data-field=facility]').count()==0 and '관련 업무' not in g.inner_text('main');A('add-material');g.locator('[data-mat=mid]').select_option('34');g.locator('[data-mat=q]').fill('60000');a=a and '허가 대상 수량' in g.inner_text('#dutyResult')
        g.locator('[data-mat=q]').fill('500');b=g.locator('#dutyResult [data-action=site-mode]').is_visible();g.click('main .case-next button');b=b and '1. 서류단계' in g.inner_text('#siteTabs') and '위반' in g.locator('.site-btns').first.inner_text()
        J("state.step=1;render()");n=J('state.cases.length');g.click('#dutyResult [data-action=site-mode]');c1=J("active().task+active().permitMode+active().materials[0].q+state.cases.length")==f'inspectionminor500{n}'
        g.select_option('[data-field=minorPlace]','in');g.click('main .case-next button');g.click('#siteTabs button:nth-child(2)');it=g.locator('.site-item',has_text='용기 쌓는 높이');it.locator('[data-measure]').fill('4.5');c1=c1 and '0.5m 많습니다' in it.inner_text() and '부적합 모아보기 (1)' in g.inner_text('#siteBad')
        J("state.step=3;render()");c1=c1 and '시정보완 명령' in g.inner_text('main');J("state.step=1;render()");g.locator('[data-mat=q]').fill('5000');g.click('#minorResult [data-action=site-mode]');c1=c1 and J('active().permitMode')=='none' and '허가 대상 수량' in g.inner_text('#dutyResult')
        J("state.stage=1;state.step=2;render()");g.locator('.site-item',has_text='실제 품명과 수량').locator('.s-fix').click();e2=g.locator('.site-item',has_text='품명을 알 수 없는').locator('.s-fix').count()==0;J("state.step=3;render()");m=g.inner_text('main');n=J('state.cases.length')
        e2=e2 and '위반 1건' in m and '적용할 처분' in m and '3년 이하 징역 또는 3천만원 이하 벌금' in m and '위험물·시설 제거 등 조치명령' in m;g.locator('[data-action=go-enforce][data-k="c34-3-1"]').click();c1=c1 and (e2 or print(m)) and J("active().task+active().violation")=='enforcec34-3-1';J("state.cases.pop();state.active=state.cases.at(-1).id")
        J("newCase('inspection')");g.select_option('main [data-field=permitMode]','minor');d=J("active().task+active().permitMode")=='inspectionminor'
        J("newCase('inspection');active().facility='1';state.step=2;state.stage=1;render()");k=g.inner_text('#siteTabs');dt=g.locator('.site-deep');e=not dt.evaluate('x=>x.open');dt.locator('summary').click();dt.locator('.s-fix').first.click();e=e and g.inner_text('#siteTabs')!=k and '(1)' in g.inner_text('#siteBad')
        J("state.cases.splice(-3);state.active=state.cases.at(-1)?.id||null");return (a and b and c1 and d and e) or print(a,b,c1,d,e)
    test('현장점검 대상 선택: 무허가 판정, 소량위험물로 전환, 접힌 구조 항목',target)
    def fold():
        J("newCase('closure');state.step=2;render()");s=g.locator('.checkstatus').first;m=s.locator('.check-more');h=s.bounding_box()['height'];a=not m.is_visible() and h<60
        s.locator('.check-toggle').click();b1=m.is_visible();s.locator('[data-state=na]').click();s.locator('textarea').fill('사유');J("render()");c1=g.locator('.checkstatus').first.locator('.check-more').is_visible() and g.locator('.check-more:visible').count()==1
        J("state.cases.pop();state.active=state.cases.at(-1).id");return (a and b1 and c1) or print(a,b1,c1,h)
    test('체크리스트: 상태·메모는 필요할 때 펼침',fold)
    def dt(d,h,m):
        g.fill('[data-dt=d]',d);g.locator('[data-dt=d]').dispatch_event('change');g.select_option('[data-dt=h]',h);g.select_option('[data-dt=m]',m)
    def h24():
        r=[];J("newCase('temporary')");r.append(all(x>=100 for x in g.evaluate("[...document.querySelectorAll('.dt-row select')].map(e=>e.offsetWidth)")) if g.viewport_size['width']>400 else True);r.append(g.locator('[data-dt=h] option').all_inner_texts()==['시']+['%02d시'%i for i in range(0,24)]);r.append(g.locator('input[type=datetime-local],input[type=time]').count()==0)
        dt('2026-12-28','13','05');r.append(J("active().receipt")=='2026-12-28T13:05');J("active().receipt='2026-12-27T24:00';render()");r.append(g.input_value('[data-dt=d]')=='2026-12-28' and g.input_value('[data-dt=h]')=='00');g.select_option('[data-dt=h]','23');r.append(J("active().receipt")=='2026-12-28T23:00');g.select_option('[data-dt=h]','00');r.append(J("active().receipt")=='2026-12-28T00:00');J("render()");r.append(g.input_value('[data-dt=d]')=='2026-12-28' and g.input_value('[data-dt=h]')=='00')
        J("state.cases.pop();state.active=state.cases.at(-1).id;go('calc')");return all(r) or bool(print('24시',r))
    def first():
        J("newCase('temporary')");dt('2026-12-28','09','03');a='2027-01-05' in g.inner_text('#processingCase') or '2027. 1. 5' in g.inner_text('#processingCase')
        J("setField(active(),'facility','8');state.step=1;render()");b1=g.locator('[data-field=receipt]').count()==0 and J("caseProcessDate(active())")=='2027-01-05 09:03'
        J("newCase('install')");dt('2026-12-28','09','03');g.select_option('[data-field=procId]',index=1);c1=J("active().receipt")=='2026-12-28T09:03' and bool(J("caseProcessDate(active())"))
        J("state.cases.splice(-2);state.active=state.cases.at(-1).id");return (a and b1 and c1) or print(a,b1,c1)
    test('접수일시는 기본 정보에서 입력, 유형을 바꿔도 유지',first)
    test('접수 시각은 오전·오후 없이 00~23시로 선택',h24)
    test('결과 화면: 남은 항목과 핵심 표시, 항목으로 이동 후 뒤로가기',left)
    J("document.querySelectorAll('.result-more').forEach(d=>d.open=true)")
    test('TXT·엑셀·보완사항 파일 저장',lambda:(lambda t:'임시저장' in t and '3m 이상' in t)(dl('main [data-action=report-txt]')) and xl() and (lambda t:'보완하시기 바랍니다' in t and '현재 상태: 보완 메모' in t and '근거: ' in t and 'O:' not in t and 'R:' not in t)(dl('main [data-action=fix-txt]')))
    test('출력물 버전 표기',lambda:(A('report'),'앱 V4.78' in g.inner_text('main'))[-1])
    def rt():
        t=J("JSON.stringify(snapshot())");before=J("JSON.stringify(state.cases.map(c=>[c.id,c.task,c.status,c.checks]))");g.click('#nav [data-view=cases]');A('erase-all')
        if J("state.cases.length")!=0 or J("localStorage.getItem(STORE)") is not None:return False
        J("go('sources')");g.set_input_files('#import',{'name':'b.json','mimeType':'application/json','buffer':t.encode()});g.wait_for_timeout(300)
        return J("JSON.stringify(state.cases.map(c=>[c.id,c.task,c.status,c.checks]))")==before
    test('종전 백업 파일을 열면 내용 동일',rt)
    test('잘못된 파일 거부, 기존 기록 유지, 위쪽 백업 버튼 없음',lambda:(J("go('sources')"),g.set_input_files('#import',{'name':'x.json','mimeType':'application/json','buffer':b'{"a":1}'}),g.wait_for_timeout(200),J("state.cases.length>0") and g.locator('#backup,#motionToggle,.top input').count()==0 and '실패' in g.inner_text('#toast'))[-1])
    test('사용자 입력 코드 실행 차단(XSS)',lambda:(J("active()||selectCase(state.cases[0].id);active().label='<img src=x onerror=window.X=1>';go('cases')"),g.wait_for_timeout(150),J("window.X===undefined&&!main.querySelector('img')"))[-1])
    # 법령 링크
    refs=J("""()=>{const s=new Set(),add=r=>String(r||'').split(';').filter(Boolean).forEach(v=>{const[k,...x]=v.split(':');if(!LAW[k]){s.add('BAD '+v);return}refParts(x.join(':')).forEach(p=>s.add(k+'|'+p+'|'+lawLink(k,p)))});
      for(const t of TASKS){add(t.ref);for(const basis of ['2026-12-23','2027-03-01'])for(const fa of [{id:''},...FACILITIES])for(const q of ['10','500000']){const c={...makeCase(t.id),basis,facility:fa.id,samePlace:'yes',materials:[{mid:'31',d:'200',q}]};allItems(c).forEach(a=>add(a.ref));legalDuties(c).forEach(d=>add(d.ref));add(legalRefs(c,t))}}
      DEADLINES.forEach(d=>add(d[2]));PROCESS.filter(p=>p.url).forEach(p=>s.add('R|'+p.source+'|'+p.url));return [...s]}""")
    ok=re.compile(r'^https://www\.law\.go\.kr/(법령/[가-힣]+(/(제\d+조(의\d+)?|부칙))?|법령별표서식/\([가-힣]+,(별표|서식)\d+(의\d+)?\)|자치법규/경기도위험물안전관리조례|행정규칙/위험물예방행정처리규정)$')
    bad=[r for r in refs if not r.startswith('O|') and not ok.match(unquote(r.split('|')[-1]))]
    test(f'법령 링크 {len(refs)}개: 종전 조례 외 모두 날짜·일련번호 없는 공식 주소',lambda:not bad or bad[:4])
    test('밝은 화면 설정 기억',lambda:(g.click('#appearanceToggle'),g.reload(),J("document.body.dataset.appearance")=='light')[-1])
    g.click('#appearanceToggle')
    g.wait_for_timeout(900);J("state.dirty=false;localStorage.setItem(STORE,'{깨짐')");g.wait_for_timeout(300);g.reload();g.wait_for_timeout(300);test('저장값 손상 시 앱은 열리고 원본 보관',lambda:J("state.cases.length==0&&!!localStorage.getItem(STORE+':damaged')"));c.close()
    c,g=page(1200,800);J=g.evaluate;J("Storage.prototype.setItem=()=>{throw Error('x')};newCase('closure')");g.wait_for_timeout(500)
    test('저장 불가 환경 안내',lambda:'저장 안 됨' in g.inner_text('#storeStatus'));J("state.dirty=false");c.close()
    # 법령 개정 (가상 자료, 실제 개정 아님) — 웹 배포 상황 재현
    import http.server,threading,functools,tempfile,shutil,datetime as dt
    srv=Path(tempfile.mkdtemp());shutil.copy(next(root.glob('위험물*_V*.html')),srv/'index.html')
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self,*a):pass
    hs=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=str(srv)));threading.Thread(target=hs.serve_forever,daemon=True).start()
    web=f'http://127.0.0.1:{hs.server_port}/index.html'
    today=dt.datetime.now(dt.timezone(dt.timedelta(hours=9))).date();D=lambda n:(today+dt.timedelta(n)).isoformat()
    ch=lambda law,part,ef,kind,keys=[]:{'law':law,'part':part,'title':'','ef':ef,'no':'1','kind':kind,'keys':keys}
    import os,itertools;tick=itertools.count(1)  # 시험 서버는 변경 시각을 초 단위로만 비교하므로 매번 다른 시각을 준다
    def stamp():os.utime(srv/'hazmat-law.json',(1.8e9+next(tick)*10,)*2)
    law=lambda values=[],changes=[],at=None:((srv/'hazmat-law.json').write_text(json.dumps({'schema':1,'checkedAt':at or today.isoformat(),'versions':{'E':['2026-07-01',D(30)]},'values':values,'changes':changes},ensure_ascii=False)),stamp())
    law([{'key':'prevent.3','from':D(30),'v':4000},{'key':'mat.31','from':D(60),'v':300},{'key':'dl.2','from':D(-5),'v':20},{'key':'proc.closure','from':D(-5),'v':3}],
        [ch('E','제15조',D(30),'auto',['prevent.3']),ch('E','별표 1',D(60),'auto',['mat.31']),ch('E','제17조',D(40),'hold'),ch('L','제11조',D(-5),'auto',['dl.2']),ch('R','서식 29',D(-5),'auto',['proc.closure']),ch('R','별표 6',D(-3),'notice')])
    c=b.new_context(viewport={'width':1200,'height':900},timezone_id='Asia/Seoul');g=c.new_page();g.set_default_timeout(4000);g.on('pageerror',lambda e:errs.append(str(e)));g.on('dialog',lambda d:d.accept());J=g.evaluate
    g.goto(web);g.wait_for_timeout(600);T=lambda:g.inner_text('main')
    test('개정 알림: 홈 상단에 시행일·바뀐 값 표시',lambda:'법령 개정 알림 6건' in T() and '200 → 4,000배 이상' in T() and '30일 남음' in T())
    test('메뉴에 새 알림 개수',lambda:g.inner_text('.navcount')=='6')
    if shots:g.screenshot(path=str(shots/'law_home.png'),full_page=True)
    def st(basis):return J("b=>{const c={...makeCase('install'),facility:'3',samePlace:'yes',materials:[{mid:'31',d:'200',q:'600000'}],basis:b};return ['prevention','periodic','regular'].map(i=>dutyStatus(c,i)).join()+' '+fmt(ratio(c).total)}",basis)
    test('시행 전 기준일: 개정 전 값으로 판정',lambda:st(D(29))=='yes,yes,yes 3000' or st(D(29)))
    test('시행일부터: 새 배수로 판정 변경(대상→비대상)',lambda:st(D(30))=='no,no,yes 3000' or st(D(30)))
    test('구조가 바뀐 조문: 시행일부터 판정 보류',lambda:st(D(40))=='no,no,unknown 3000' or st(D(40)))
    test('지정수량 변경: 시행일부터 배수 재계산',lambda:st(D(60)).endswith(' 2000') or st(D(60)))
    def ui():
        J("newCase('prevention');(c=>{c.facility='3';c.samePlace='yes';c.materials=[{mid:'31',d:'200',q:'600000',confirm:false}]})(active());state.step=1;render()");t=T()
        return '개정으로 판정이 바뀝니다' in t and '예방규정 작성·제출 대상 → 비대상' in t and g.locator('main .lawmark').count()>0
    test('시설 화면: 예정된 판정 변화와 조문 옆 시행일 표시',ui)
    if shots:g.screenshot(path=str(shots/'law_case.png'),full_page=True)
    def chk2():
        J("newCase('install');(c=>{c.facility='3';c.samePlace='yes';c.materials=[{mid:'31',d:'200',q:'600000',confirm:false}]})(active());render()")
        g.click('main .step[data-step="2"]');t=T();return '개정 확인' in t and '별표 6 (' in t
    test('체크리스트: 시행된 개정 확인 항목 자동 추가',chk2)
    test('기준일을 시행일 뒤로 바꾸면 화면 판정도 변경',lambda:(g.click('main .step[data-step="0"]'),g.fill('[data-field=basis]',D(60)),g.click('main .step[data-step="1"]'),'2,000 배' in g.inner_text('#ratioResult') and g.locator('[data-mat=d]').input_value()=='300')[-1])
    test('폐지신고 기한 14일→20일 (시행 후 폐지일)',lambda:J("d=>filingCalc('2',d).base",D(-5))==D(15) and J("d=>filingCalc('2',d).base",D(-6))==D(8))
    test('기한 안내 문구도 새 값',lambda:J("d=>filingText(2,d)",D(0))=='폐지일부터 20일 이내' and J("checklist({...makeCase('closure')}).some(x=>x.title.startsWith('폐지일부터 20일'))"))
    test('민원 처리기간 5일→3일 (접수일 기준)',lambda:J("d=>processResult({procId:'closure',receipt:d+'T09:00'},'closure').days",D(0))==3 and J("d=>processResult({procId:'closure',receipt:d+'T09:00'},'closure').days",D(-6))==5)
    test('조문 옆 개정 표시를 누르면 개정 내역으로 이동',lambda:(g.locator('main .lawmark').first.click(),J("state.view")=='sources' and '개정 내역과 자동 반영' in T())[-1])
    if shots:g.screenshot(path=str(shots/'law_sources.png'),full_page=True)
    test('확인했음: 시행된 개정만 닫히고, 시행 전 개정은 닫는 단추 없이 계속 보임',lambda:(g.click('#nav [data-view=home]'),g.click('main [data-action=law-seen]'),g.wait_for_timeout(100),g.reload(),g.wait_for_timeout(500),'법령 개정 알림 3건' in T() and g.locator('.lawnews li').count()==3 and g.locator('main [data-action=law-seen]').count()==0 and g.inner_text('.navcount')=='3')[-1])
    def later():
        law([{'key':'regular','from':D(-1),'v':300000}],[ch('E','제17조',D(-1),'auto',['regular'])]);J("lawFetched=0;updateLaw()");g.wait_for_timeout(500);return g.locator('.lawnews').count()==1 and J("val('regular')")==300000
    test('열어 둔 화면도 새 개정을 받아 알림',later)
    def typing():
        g.click('#nav [data-view=calc]');J("state.standalone.materials=[{mid:'31',d:'200',q:'',confirm:false}];state.standalone.samePlace='yes';render()");q=g.locator('[data-mat=q]');q.click();q.type('12');law([{'key':'regular','from':D(-1),'v':400000}],[ch('E','제17조',D(-1),'auto',['regular'])]);J("lawFetched=0;updateLaw()");g.wait_for_timeout(500);q.type('34');return q.input_value()=='1234' and J("val('regular')")==400000
    test('입력 중 자료가 갱신돼도 입력 유지',typing)
    bad=[('범위 밖 값',{'schema':1,'checkedAt':D(1),'values':[{'key':'regular','from':D(-1),'v':1}],'changes':[]}),('모르는 항목',{'schema':1,'checkedAt':D(1),'values':[{'key':'x','from':D(-1),'v':5}],'changes':[]}),('형식 오류',{'a':1})]
    def reject():
        for _,x in bad:
            (srv/'hazmat-law.json').write_text(json.dumps(x));stamp();J("lawFetched=0;updateLaw()");g.wait_for_timeout(300)
            if J("val('regular')")!=400000:return False
        return True
    test('잘못된 법령 자료는 거부하고 기존 값 유지',reject)
    (srv/'hazmat-law.json').unlink();g.reload();g.wait_for_timeout(500);test('서버 연결 실패 시 저장해 둔 자료로 판정',lambda:J("val('regular')")==400000)
    test('자료가 10일 넘게 오래되면 안내',lambda:(J("LAW_DATA.checkedAt=dayAdd(TODAY(),-11);go('home')"),'11일 지났습니다' in T())[-1])
    J("LAW_DATA.changes=[{id:'x',law:'E',part:'제15조',title:'<img src=x onerror=window.Y=1>',ef:TODAY(),kind:'notice',keys:[]}];go('home')");g.wait_for_timeout(100);test('법령 자료 속 코드 실행 차단',lambda:J("window.Y===undefined&&!main.querySelector('.lawnews img')"))
    c.close()
    law([{'key':'prevent.3','from':D(30),'v':4000}],[ch('E','제15조',D(30),'auto',['prevent.3']),ch('E','제17조',D(40),'hold')])
    c=b.new_context(viewport={'width':360,'height':780},device_scale_factor=1.5,timezone_id='Asia/Seoul');g=c.new_page();g.goto(web);g.wait_for_timeout(500)
    test('폰360 개정 알림: 가로 넘침 없음',lambda:g.evaluate("document.documentElement.scrollWidth<=innerWidth"))
    if shots:g.screenshot(path=str(shots/'law_phone.png'))
    c.close()
    # 설치(PWA)·QR·오프라인
    for f in ('index.html','sw.js','app.webmanifest','위험물어봐_V4.78.html'):shutil.copy(root/f,srv/f)
    shutil.copytree(root/'icons',srv/'icons',dirs_exist_ok=True);law()
    base=web.rsplit('/',1)[0]+'/';AND='Mozilla/5.0 (Linux; Android 15; SM-S931N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36';IPH='Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1'
    def phone(ua,q='?install=1'):
        c=b.new_context(viewport={'width':360,'height':780},device_scale_factor=1.5,user_agent=ua,has_touch=True,is_mobile=True);g=c.new_page();g.set_default_timeout(4000);g.on('pageerror',lambda e:errs.append(str(e)));g.on('console',lambda m:errs.append(m.text) if m.type=='error' else None);g.goto(base+q);g.wait_for_timeout(500);return c,g
    c,g=phone(AND);B=lambda:g.inner_text('#installBody');cdp=c.new_cdp_session(g)
    test('QR 주소로 열면 설치 안내가 바로 열림',lambda:g.evaluate("$('#installDialog').open") and '홈 화면에 설치하기' in B() and '?' not in g.url)
    test('Chrome 설치 조건 충족(매니페스트·아이콘·서비스워커)',lambda:(lambda e:not [x for x in e if x['errorId'] not in ('in-incognito',)] or e)(cdp.send('Page.getInstallabilityErrors')['installabilityErrors']))
    test('매니페스트 오류 없음',lambda:(lambda m:not m['errors'] and 'standalone' in m['data'])(cdp.send('Page.getAppManifest')))
    g.evaluate("(()=>{const e=new Event('beforeinstallprompt',{cancelable:true});e.prompt=()=>{window.P=1};e.userChoice=Promise.resolve({outcome:'accepted'});dispatchEvent(e)})()")
    if shots:g.screenshot(path=str(shots/'install_android.png'))
    test('안드로이드: 설치 버튼 한 번으로 설치 창 호출',lambda:(g.click('[data-install=prompt]'),g.wait_for_timeout(200),g.evaluate("window.P===1&&!$('#installDialog').open"))[-1])
    test('설치 완료 후 안내 배너 사라짐',lambda:(g.evaluate("dispatchEvent(new Event('appinstalled'))"),g.wait_for_timeout(100),g.locator('.installbar').count()==0)[-1])
    test('오프라인에서도 앱이 열리고 법령 자료 유지',lambda:(g.evaluate("navigator.serviceWorker.ready.then(()=>1)"),g.reload(),g.wait_for_timeout(500),c.set_offline(True),g.reload(),g.wait_for_timeout(500),g.locator('#nav button').count()==9 and g.evaluate("LAW_DATA.checkedAt")==today.isoformat())[-1])
    c.close();errs[:]=[e for e in errs if 'ERR_INTERNET_DISCONNECTED' not in e]
    c,g=phone(AND);test('설치 창이 안 나오는 브라우저: 직접 추가 방법 안내',lambda:(g.locator('[data-install=prompt]').is_visible(),g.click('[data-install=prompt]'),g.wait_for_timeout(100),'홈 화면에 추가' in g.inner_text('#installBody') and g.locator('[data-install=prompt]').count()==0)[-1]);c.close()
    c,g=phone(AND+' KAKAOTALK 25.1.0');test('카카오톡(안드로이드): Chrome으로 열기',lambda:g.get_attribute('#installBody a','href').startswith('intent://gurifire.github.io/hazmat/?install=1#Intent;') and (g.wait_for_timeout(600),g.evaluate('window.chromeMove===1&&$("#installDialog").open'))[-1]);c.close()
    c,g=phone(IPH);test('아이폰: 공유→홈 화면에 추가 안내',lambda:'공유 버튼' in g.inner_text('#installBody') and '홈 화면에 추가' in g.inner_text('#installBody'))
    if shots:g.screenshot(path=str(shots/'install_ios.png'))
    c.close();c,g=phone(IPH+' KAKAOTALK 25.1.0');test('카카오톡(아이폰): Safari로 열기 안내',lambda:'Safari로 열기' in g.inner_text('#installBody'));c.close()
    c,g=phone(AND,'')
    def quiet():
        r=[]
        for ua in (AND,AND+' NAVER(inapp; search; 2000)'):
            x=b.new_context(viewport={'width':390,'height':780},user_agent=ua,has_touch=True,is_mobile=True);x.add_init_script("window.GO=0;history.go=()=>{GO++}");h=x.new_page();h.set_default_timeout(5000);h.goto(base+'?install=1');h.wait_for_timeout(500);r.append(h.evaluate("$('#installDialog').open"));h.tap('#installDialog [data-install=close]');h.wait_for_timeout(200);r.append(h.evaluate("!GO&&!navWaiting&&!$('#installDialog').open"))
            h.evaluate("window.dispatchEvent(new Event('beforeinstallprompt',{cancelable:true}))");h.wait_for_timeout(150);r.append(h.evaluate("!$('#installDialog').open"))
            for v in ('guide','calc'):h.tap('#menu');h.wait_for_timeout(150);h.tap(f'#nav [data-view={v}]');h.wait_for_timeout(1400);r.append(h.evaluate("state.view==='"+v+"'&&!navWaiting"))
            x.close()
        return all(r) or bool(print(r))
    test('QR 설치 안내를 닫고 그대로 사용: 뒤로 이동 없음, 되돌리기를 무시하는 휴대폰에서도 안 멈춤',quiet)
    op=lambda g:g.evaluate("$('#installDialog').open")
    test('다른 QR·링크(주소만)로 처음 열어도 설치 안내',lambda:op(g) and '설치' in g.inner_text('#installBody'))
    REL="navigator.getInstalledRelatedApps=async()=>window.name==='has'?[{platform:'webapp'}]:[]"
    def again():
        r=[]
        for ua in (AND,AND.replace('Chrome/','SamsungBrowser/28.0 Chrome/')):
            c2,h=phone(ua,'');h.add_init_script(REL if ua==AND else 'delete Navigator.prototype.getInstalledRelatedApps');h.goto(base);h.wait_for_timeout(300)
            if op(h):h.click('[data-install=close]')
            h.goto(base);h.wait_for_timeout(300);r.append(op(h))
            if ua==AND:
                h.reload();h.wait_for_timeout(300);r.append(op(h));h.evaluate("window.name='has'");h.goto(base+'?install=1');h.wait_for_timeout(300);r+=[op(h),h.locator('.installbar').count(),'이미 설치되어' in h.inner_text('#toast')]
                h.evaluate("window.name='';setPref('installLater',true)");h.goto(base);h.wait_for_timeout(300);r.append(op(h));h.click('[data-install=close]');h.click('[data-install=later]');h.goto(base);h.wait_for_timeout(300);r.append(op(h));h.goto(base+'?install=1');h.wait_for_timeout(300);r.append(op(h))
            else:
                h.evaluate("(()=>{const e=new Event('beforeinstallprompt',{cancelable:true});e.prompt=()=>{};e.userChoice=Promise.resolve({outcome:'dismissed'});dispatchEvent(e)})()");h.wait_for_timeout(200);r.append(op(h) and h.locator('[data-install=prompt]').is_visible())
            c2.close()
        return r==[True,False,False,0,True,True,False,True,False,True] or print('설치',r)
    test('설치 여부로 판단: 안 깔렸으면 다시 열 때마다, 깔렸으면 안내만, 직접 닫으면 QR일 때만',again)
    def fresh():
        c2,h=phone(AND,'');h.evaluate("window.K=1");j=srv/'hazmat-law.json';o=j.read_text();r=[];vis="document.dispatchEvent(new Event('visibilitychange'))"
        if op(h):h.click('[data-install=close]')
        h.evaluate(vis);h.wait_for_timeout(500);r.append(h.evaluate('window.K'));d=json.loads(o);d['app']='99.0';j.write_text(json.dumps(d,ensure_ascii=False));stamp()
        h.evaluate("go('calc')");h.evaluate(vis);h.wait_for_timeout(500);r.append(h.evaluate('window.K'));h.evaluate("go('home')");h.evaluate(vis);h.wait_for_timeout(900);r.append(h.evaluate('window.K||0'))
        h.evaluate("window.K=2");h.evaluate(vis);h.wait_for_timeout(500);r.append(h.evaluate('window.K'));j.write_text(o);stamp();c2.close();return r==[1,1,0,2] or bool(print('새로고침',r))
    test('켜 둔 앱: 새 버전이 있으면 홈에서 한 번만 새로 고침, 작업 중에는 안 함',fresh)
    test('네이버 QR을 거치면 다시 열어도 설치 안내, 새로고침은 제외',lambda:(g.goto(base,referer='https://m.site.naver.com/2nEbk'),g.wait_for_timeout(300),op(g) and (g.reload(),g.wait_for_timeout(300),not op(g))[-1])[-1])
    test('설치·공유 창: QR·PC 파일·법령 자료, 넘침 없음',lambda:(g.click('footer [data-install=share]'),g.wait_for_timeout(200),g.locator('.qr svg path').count()==1 and g.locator('#installBody a[download]').count()==2 and g.evaluate("$('#installDialog').scrollWidth<=$('#installDialog').clientWidth"))[-1])
    if shots:
        g.evaluate("$('#installDialog').scrollTo(0,260)");g.screenshot(path=str(shots/'share.png'))
        import cv2;im=cv2.imread(str(shots/'share.png'));test('화면 속 QR 인식',lambda:cv2.QRCodeDetector().detectAndDecode(im)[0]=='https://gurifire.github.io/hazmat/?install=1')
    def contrast(mode):
        c2,h=page(1200,900);bad=[]
        h.evaluate("newCase('install');(c=>{c.facility='3';c.samePlace='yes';c.materials=[{mid:'31',d:'200',q:'600000',confirm:true}]})(active());checklist(active()).slice(0,5).forEach((x,i)=>active().checks[x.id]={status:['ok','fix','unknown','na','none'][i],note:'n'});Object.assign(state.standalone,{facility:'3',samePlace:'yes',materials:active().materials})");h.evaluate(f"setAppearance('{mode}')")
        for v,s in [(x,0) for x in ('home','tasks','calc','cases','tools','guide','sources','report')]+[('case',i) for i in range(4)]:
            h.evaluate(f"state.step={s};go('{v}');document.querySelectorAll('details').forEach(d=>d.open=true)");h.wait_for_timeout(320);bad+=[v+' '+x for x in h.evaluate(CON)]
        c2.close();return True if not bad else (_ for _ in ()).throw(Exception(' / '.join(bad[:4])))
    for mode in ('dark','light'):test('모든 화면 글자 대비 4.5:1 이상(펼침 포함): '+mode,lambda mode=mode:contrast(mode))
    def menus():
        c2,h=page(360,780);h.click('#menu');Q="[...document.querySelectorAll('#nav button')].map(b=>b.innerText.trim().replace(/\\s+/g,' '))"
        m=h.evaluate(Q);ok=h.evaluate("[...document.querySelectorAll('#nav button')].every(b=>b.offsetParent&&b.offsetHeight>=44)");c2.close();c3,k=page(1440,900);pc=k.evaluate(Q);c3.close();return m==pc and len(m)==9 and not any('행정처분' in x for x in m) and ok
    def phonetop():
        r=[]
        for w in(320,360,412,720):
            c2,h=page(w,780)
            for v in('home','calc','sources'):
                h.evaluate(f"go('{v}')");h.wait_for_timeout(400);h.evaluate('scrollTo(0,500)');h.wait_for_timeout(200)
                r.append(h.evaluate("(()=>{const e=['.top-logo','.top .crumb b','#menu','#appearanceToggle'].map(s=>document.querySelector(s).getBoundingClientRect());return e.every((a,i)=>a.width>20&&a.top>=0&&a.bottom<90&&a.right<=innerWidth&&(!i||a.left>=e[i-1].right))&&document.querySelector('.top .crumb b').scrollWidth<=document.querySelector('.top .crumb').clientWidth+1})()"))
            c2.close()
        return all(r) or bool(print(r))
    test('휴대폰 상단에 로고·앱 이름·메뉴가 고정(320~720)',phonetop)
    def enf():
        c2,h=page(360,780);h.click('#menu');h.click('#nav [data-view=guide]');h.click('[data-situ="검사·처분"] summary');h.wait_for_timeout(900);h.click('[data-wc=all]');a='허가 취소·사용정지' in h.text_content('main') and h.locator('.reference-details[open]').count()==0 and h.locator('.wc-rows [data-wc]').count()==5
        h.click('main [data-action=new-case][data-id=enforce]');a=a and h.evaluate("active().task")=='enforce';c2.close();return a
    test('검사·처분 → 처분 종류 한눈에 보기 → 새 검토',enf)
    def guide():
        c2,h=page(360,780);h.click('#menu');h.click('#nav [data-view=guide]');h.click('[data-wc-tab=fac]');h.select_option('#guideFacility','3');h.locator('.flow-node').first.click();a='500,000L' in h.inner_text('#flow0')
        h.click('[data-wc-tab=std]');h.click('[data-action=guide-open]');a=a and h.evaluate("[...document.querySelectorAll('.guide-part')].every(d=>d.open)") and '간막이 둑' in h.inner_text('#guideBody')
        h.select_option('#guideFacility','13');a=a and '준용하는 제조소 기준' in h.inner_text('#guideBody')
        h.evaluate("go('forms')");h.fill('#formSearch','과태료');a=a and h.locator('.form-list li').count()>=1 and h.evaluate('document.documentElement.scrollWidth<=innerWidth');c2.close();return a
    test('기준·서식: 시설 선택, 펼치기, 찾기',guide)
    def navline():
        for w in (900,1060,1180,1240,1280,1440):
            c2,h=page(w,800);n=h.evaluate("new Set([...document.querySelectorAll('#nav button')].map(b=>b.offsetTop)).size+(document.documentElement.scrollWidth>innerWidth?9:0)");c2.close()
            if n!=1:raise Exception(f'{w} {n}줄')
        return True
    test('PC 메뉴 8개가 한 줄(900~1440)',navline)
    def aligned():
        for w in (721,960,1060,1440,1860,2560):
            c2,h=page(w,800);r=h.evaluate("(()=>{const q=s=>document.querySelector(s).getBoundingClientRect(),d=q('main .desk');return [q('.brand').left-d.left,q('#nav button').left-d.left,q('.crumb').width,q('#nav').top<q('.topright').bottom||q('.brand').right>q('.topright').left?9:0,[...document.querySelectorAll('.topright .btn')].filter(e=>e.offsetParent).every(e=>{const b=e.getBoundingClientRect();return e.contains(document.elementFromPoint(b.left+b.width/2,b.top+b.height/2))})?0:9,q('.topright').right-d.right].map(Math.round)})()");c2.close()
            if any(abs(x)>1 for x in r):raise Exception(str(w)+str(r))
        return True
    test('PC 상단: 첫 줄 로고·단추, 둘째 줄 왼쪽 메뉴, 본문과 끝 맞음(721~2560)',aligned)
    def heroes():
        for w in (320,360,384,412,600,720):
            c2,h=page(w,780);r=h.evaluate("(()=>{const q=s=>document.querySelector(s).getBoundingClientRect(),H=q('.hero'),t=q('.hero h1'),p=q('.hero p'),a=q('.motion-art'),b=q('.hero .btn'),s=q('.stat');return [document.documentElement.scrollWidth<=innerWidth,t.bottom<=p.top+1,p.right<=a.left,a.bottom<=b.top+1,b.bottom<H.bottom,H.height<=440,s.top<780]})()");c2.close()
            if not all(r):raise Exception(str(w)+str(r))
    test('모바일 홈: 제목·설명·그래픽·버튼 겹침 없음(320~720)',heroes)
    test('업무 메뉴: 모바일과 PC의 항목·순서 같음',menus)
    for w in (384,1280):
        c3,m=page(w,700)
        m.evaluate("()=>{for(let i=0;i<6;i++)newCase('quantity');window.moved=s=>{const y=scrollY;document.querySelector(s).click();const a=animations.map(x=>x.effect);return [a.some(x=>x.target===main),a.length>0,a.some(x=>x.getKeyframes().some(k=>k.transform&&k.transform!=='none')),scrollY===y]}}")
        def tabs(m=m):
            ok=m.evaluate("()=>{go('home');return moved('#nav [data-view=cases]')}")[:3]==[True,True,True]
            for v,s in (('cases','[data-filter=fix]'),('tools','[data-tab=processing]'),('tasks','[data-action=group]:nth-child(3)'),('guide','[data-wc-tab=std]')):
                m.evaluate("v=>go(v)",v);m.evaluate("scrollTo(0,40)");ok=ok and m.evaluate("s=>moved(s)",'main '+s)==[False,True,False,True]
            m.evaluate("selectCase(state.cases[0].id)");return ok and m.evaluate("moved('.steps [data-step=\"1\"]')")==[False,True,False,True]
        test('모션: 메인 메뉴는 화면 전체, 내부 탭은 내용만 '+str(w)+'px',tabs)
        c3.close()
    def homelogo():
        r=[]
        for vw,sels in ((390,['.top-logo','.crumb']),(1280,['.brand'])):
            x=b.new_page(viewport={'width':vw,'height':800});x.goto((root/'위험물어봐_V4.78.html').as_uri())
            for s in sels:x.evaluate("go('guide')");x.click(s);r.append(x.evaluate("state.view")=='home')
            x.evaluate("go('forms')");x.focus(sels[-1]);x.keyboard.press('Enter');r.append(x.evaluate("state.view")=='home');x.close()
        return all(r) or bool(print(r))
    test('로고·앱 이름을 누르면 홈',homelogo)
    def toastmid():
        r=[]
        for vw in (320,390,1280):
            x=b.new_page(viewport={'width':vw,'height':800});x.goto((root/'위험물어봐_V4.78.html').as_uri())
            for s in ('뒤로가기를 한 번 더 누르면 종료됩니다.','복사하지 못했습니다. 문장을 길게 눌러 직접 복사하세요. 그래도 안 되면 다시 시도하세요.'):r.append(x.evaluate("s=>{toast(s);const q=$('#toast').getBoundingClientRect();return Math.abs(q.left-(innerWidth-q.right))<2&&q.left>=12}",s))
            x.close()
        return all(r) or bool(print(r))
    test('안내문: 화면 가운데',toastmid)
    test('PC용 파일 받기: 파일명·내용',lambda:(lambda d:d.suggested_filename.endswith('_V4.78.html') and Path(d.path()).read_text()==(root/'위험물어봐_V4.78.html').read_text())(dlw(g)))
    c.close()
    # PC에서 파일로 직접 열기
    good=json.loads((srv/'hazmat-law.json').read_text());good.update(app='9.1',updates=[{'v':'9.1','d':D(0),'t':'새 기능 추가','x':'설명'},{'v':'9.0','d':D(0),'t':'기준 수정','x':'설명'}],values=[{'key':'prevent.3','from':D(30),'v':4000}],changes=[ch('E','제15조',D(30),'auto',['prevent.3'])])
    c=b.new_context();g=c.new_page();g.on('pageerror',lambda e:errs.append(str(e)));g.on('dialog',lambda d:d.accept());g.route('https://gurifire.github.io/**',lambda r:r.fulfill(status=200,headers={'access-control-allow-origin':'*'},content_type='application/json',body=json.dumps(good)));g.goto(url);g.wait_for_timeout(500)
    test('PC 파일: 개정 알림·시행일 판정 자동 반영',lambda:'법령 개정 알림 1건' in g.inner_text('main') and g.evaluate("d=>[val('prevent.3',d),val('prevent.3',dayAdd(d,-1))].join()",D(30))=='4000,200')
    test('PC 파일: 중요한 업데이트가 있는 새 버전을 한 줄로 알리고 닫는 단추 없음',lambda:re.sub(r'\s+',' ',g.inner_text('#upNews'))=='새 버전 V9.1 새 기능 추가 외 1건 새 파일 받기›' and g.locator('#upNews .strip-x').count()==0 and g.get_attribute('#upNews a','href').endswith('?pcfile') and '받아 쓰세요' not in g.content())
    test('PC 파일: 설치 배너·매니페스트 없음',lambda:g.locator('.installbar').count()==0 and g.locator('link[rel=manifest]').count()==0);c.close()
    c=b.new_context();g=c.new_page();g.on('pageerror',lambda e:errs.append(str(e)));g.on('dialog',lambda d:d.accept());g.route('https://gurifire.github.io/**',lambda r:r.abort());g.goto(url);g.wait_for_timeout(300);g.evaluate("newCase('closure')")
    test('인터넷이 막힌 PC: 법령 자료 파일로 반영, 검토 기록 유지',lambda:(g.evaluate("go('sources')"),g.set_input_files('#import',{'name':'법령자료.json','mimeType':'application/json','buffer':json.dumps(good).encode()}),g.wait_for_timeout(300),g.reload(),g.wait_for_timeout(300),g.evaluate("d=>val('prevent.3',d)==4000&&state.cases.length==1",D(30)))[-1]);c.close()
    # 신구대비표
    def cmpt():
        for w in (360,1366):
            c6,q=page(w,800);q.evaluate("go('sources')");n=q.locator('.cmp-art').count();q.locator('.cmp-art summary').first.click();a=q.locator('.cmp-row').first.is_visible() and q.evaluate("$('#lawSchedule').getBoundingClientRect().bottom<=$('#lawCompare').getBoundingClientRect().top")
            few=q.locator('.cmp-row').count();q.click('[data-action=cmp-mode][data-all="1"]');b=q.locator('.cmp-row').count()>few==43 and q.locator('.cmp-art[open]').count()==1;f=[]
            for x in ('xlsx','hwpx'):
                with q.expect_download() as d:q.click(f'[data-action=cmp-{x}]')
                f.append(d.value.suggested_filename.endswith('.'+x) and open(d.value.path(),'rb').read(2)==b'PK')
            x=q.evaluate('document.documentElement.scrollWidth<=innerWidth');c6.close()
            if not (n and a and b and all(f) and x):return print(w,n,a,few,b,f,x)
        return True
    test('신구대비표: 일정 아래 표시, 범위 전환, 엑셀·한글 받기',cmpt)
    # 혼합 보관
    def mixt():
        for w in (360,1366):
            c5,q=page(w,800);q.evaluate("go('tools')");q.click('main [data-tab=mix]');q.select_option('main [data-field=facility]','2')
            for i,(m,n) in enumerate((('6','3000'),('51','3000'))):
                q.click('main [data-action=add-material]');q.select_option(f'main [data-mat=mid][data-i="{i}"]',m);q.fill(f'main [data-mat=q][data-i="{i}"]',n)
            q.select_option('main [data-field=samePlace]','yes')
            a='1m 이상 떼어 함께 저장 가능' in q.inner_text('#mixResult')
            q.click('main [data-action=add-material]');q.select_option('main [data-mat=mid][data-i="2"]','4');q.click('main [data-action=add-material]');q.select_option('main [data-mat=mid][data-i="3"]','40');b1='성상을 선택하세요' in q.inner_text('#mixResult')
            q.select_option('[data-mix="2"]','yes');t=q.inner_text('#mixResult');b2='2곳으로 나눠 저장' in t and '1번 장소' in t;q.select_option('main [data-field=facility]','3');t=q.inner_text('#mixResult');b3='예외가 없음' in t
            q.click('main [data-mode=move]');t=q.inner_text('#mixResult');b4='차량 3대로 나눠 운반' not in t and '차량 2대로 나눠 운반' in t and q.locator('.mix-table tbody td').count()==36;q.fill('main [data-mat=q][data-i="0"]','2000');b4=b4 and q.evaluate('document.documentElement.scrollWidth<=innerWidth');q.click('main [data-mode=keep]');b4=b4 and '예외가 없음' in q.inner_text('#mixResult');t=q.inner_text('#mixResult');b4=b4 and '유별 보관 기준표 (탱크저장소)' in t and '△' not in t;q.select_option('main [data-field=facility]','2');t=q.inner_text('#mixResult');b4=b4 and '유별 보관 기준표 (옥내·옥외저장소)' in t and q.locator('.mix-table td.if').count()==10 and q.locator('.mix-table td.ok').count()==2;q.click('main [data-action=clear-material]') if 0 else None
            x=b4 and q.evaluate('document.documentElement.scrollWidth<=innerWidth');q.reload();q.wait_for_timeout(300);d=q.evaluate("state.standalone.materials[2].mix");c5.close()
            if not (a and b1 and b2 and b3 and x and d=='yes'):return print(w,a,b1,b2,b3,x,d)
        return True
    test('혼재·이격거리: 휴대폰·PC에서 보관·운반 바로 판정',mixt)
    # 상태표시줄이 화면 위를 덮는 기기(안드로이드 15 태블릿 등)
    def inset():
        r=[]
        for w,h in ((360,780),(753,1205),(800,1280),(1205,753)):
            c8,q=page(w,h);s=c8.new_cdp_session(q);s.send('Emulation.setSafeAreaInsetsOverride',{'insets':{'top':40,'topMax':40,'bottom':24,'bottomMax':24}})
            r.append(q.evaluate("[...document.querySelectorAll('.brand img,.brand svg,.brand b,.brand strong,.top button,.topstatus,#nav button,.crumb')].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'&&!(innerWidth<721&&e.closest('#sidebar'))).every(e=>e.getBoundingClientRect().top>=40)"))
            q.evaluate("openLawText('L','제5조')");q.wait_for_timeout(200);r.append(q.evaluate("(r=>r.top>=40&&r.bottom<=innerHeight-24)($('#lawDialog').getBoundingClientRect())"));c8.close()
        return all(r) or print('여백',r)
    test('상태표시줄이 겹치는 화면: 상단과 조문 창이 가려지지 않음',inset)
    def bar0():
        r=[]
        AN,PC='Linux; Android 15; SM-X610','X11; Linux x86_64'
        for ua,w,h,sh,want in [(u,*x) for u in (AN,PC) for x in ((800,1280,1280,True),(753,1205,1205,True),(1280,800,800,True),(753,1166,1205,True),(753,1190,1205,True))]+[(AN,360,780,780,False)]:
            c8=b.new_context(viewport={'width':w,'height':h},screen={'width':w,'height':sh},locale='ko-KR',user_agent='Mozilla/5.0 ('+ua+') AppleWebKit/537.36 Chrome/140 Safari/537.36',has_touch=True)
            c8.add_init_script("const mm=matchMedia.bind(window);window.matchMedia=q=>q.includes('display-mode')?{matches:q.includes('standalone'),addEventListener(){}}:mm(q)")
            _,q=page(w,h,c8);r.append(q.evaluate("['.brand','.top'].every(s=>document.querySelector(s).getBoundingClientRect().top>=36)")==want);c8.close()
        return all(r) or print('높이0',r)
    test('앱 화면이 상태표시줄 아래에서 시작(viewport-fit=cover 없음)',lambda:'viewport-fit' not in (root/'index.html').read_text()[:2000])
    test('태블릿이 상태표시줄 높이를 알려 주지 않아도 상단이 가려지지 않음',bar0)
    def exempt():
        c8,q=page(360,780);r=[]
        for o in ("{task:'temporary',facility:'8',basis:'2026-12-30'}","{task:'inspection',permitMode:'minor',minorPlace:'in',basis:'2027-03-01',minorBuilt:'new'}"):
            q.evaluate("o=>{newCase(o.task);Object.assign(active(),o,{materials:[{id:'z',mid:'31',d:'200',q:o.facility?'454':'100'}]});state.step=2;state.stage=1;render()}",q.evaluate('('+o+')'))
            r+=[q.locator('.exempt-note').count()>3,q.evaluate("document.documentElement.scrollWidth<=innerWidth"),q.evaluate("[...document.querySelectorAll('.exempt-note b')].every(b=>b.getClientRects().length===1)")]
            n=q.locator('.check',has=q.locator('.exempt-note')).first;n.locator('.ref',has_text='제12조').click();r.append('기준의 특례' in q.inner_text('#lawDialog'));q.evaluate("$('#lawDialog').close()")
        c8.close();return all(r) or bool(print('특례',r))
    test('조례 특례: 구분된 확인 줄과 제12조 열기',exempt)
    def pack():
        r=[]
        for w in (360,1280):
            c8,q=page(w,780);q.evaluate("newCase('minor');Object.assign(active(),{minorPlace:'in'});render()");q.click('main [data-action=add-material]');M=q.locator('[data-mat=mid]').first;Q='[data-mat=q]'
            M.select_option(label='제2석유류 비수용성액체');r.append(q.locator('[data-pack]').count()==0 and not q.locator(Q).get_attribute('readonly'));q.fill(Q,'300');r.append(q.evaluate("active().materials[0].q")=='300')
            q.click('[data-action=pack-add]');q.keyboard.type('20');q.locator('[data-pack="1"]').fill('15');r.append(q.input_value(Q)=='300' and '= 300 L' in q.inner_text('.pack-row') and '이 품명은 L로' in q.inner_text('.pack-unit'))
            q.click('[data-action=pack-add]');r.append(q.input_value(Q)=='');q.keyboard.type('0.5');q.locator('[data-pack="1"]').nth(1).fill('100');r.append(q.input_value(Q)=='350' and '0.35' in q.inner_text('#ratioResult'))
            r.append(q.evaluate("document.documentElement.scrollWidth<=innerWidth"));q.evaluate("saveNow()");q.reload();q.wait_for_timeout(300);r.append(q.evaluate("state.cases.at(-1).materials[0].packs?.length")==2)
            q.evaluate("state.active=state.cases.at(-1).id;go('report')");r.append('20 L × 15개 + 0.5 L × 100개' in q.inner_text('main'));q.evaluate("go('case');state.step=0;render()")
            q.locator('[data-action=pack-del]').nth(1).click();r.append(q.input_value(Q)=='300');M.select_option(label='황');r.append('이 품명은 kg로' in q.inner_text('.pack-unit'));q.click('[data-action=pack-off]');r.append(q.input_value(Q)=='300' and q.locator('[data-pack]').count()==0 and not q.evaluate("active().materials[0].packs"));c8.close()
        return all(r) or bool(print('용기',r))
    test('용기 × 개수로 최대수량 계산(선택 사용)·저장·인쇄',pack)
    def flow():
        r=[]
        for w in (360,1280):
            c8,q=page(w,780);q.evaluate("state.guide.tab='duty';state.guide.flow='fac';state.guide.facility='3';go('guide')");op="[...document.querySelectorAll('.flow-stage')].map(d=>+d.open).join('')"
            r+=[q.locator('.flow-node').count()==5,q.evaluate(op)=='00000',q.evaluate("document.documentElement.scrollWidth<=innerWidth")]
            q.locator('.flow-node').nth(3).click();q.wait_for_timeout(1300);r+=[q.evaluate(op)=='00010',q.evaluate("(r=>r.top>=40&&r.top<innerHeight*.6)(document.querySelector('#flow3').getBoundingClientRect())") or q.evaluate("innerHeight+scrollY>=document.documentElement.scrollHeight-2"),'정기점검' in q.inner_text('#flow3')]
            q.locator('#flow1 summary').click();q.wait_for_timeout(1300);r+=[q.evaluate(op)=='01000',q.evaluate("(r=>r.top>=40&&r.top<innerHeight*.6)(document.querySelector('#flow1').getBoundingClientRect())")];q.select_option('#guideFacility','2');r.append(q.locator('.flow-node').all_inner_texts()==['1\n허가','2\n완공검사','3\n사용 중','4\n변경·폐지'] and q.evaluate('document.documentElement.scrollWidth<=innerWidth'))
            q.select_option('#guideFacility','');r.append('모든 시설' in q.locator('.flow-stage').nth(2).text_content());q.locator('.flow-node').first.click();q.locator('#flow0 .ref').first.click();r.append(q.locator('#lawDialog').is_visible());c8.close()
        return all(r) or bool(print('흐름도',r))
    test('시설별 업무흐름도: 그림을 누르면 그 단계만 펼침',flow)
    def wflow():
        r=[]
        for w in (360,768,1280):
            c8,q=page(w,780);fit="document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.wf-node b,.wf-node small,.wf-ways section>*')].every(e=>{const a=e.getBoundingClientRect(),b=e.closest('.wf-node,section').getBoundingClientRect();return e.scrollWidth<=e.clientWidth+1&&a.left>=b.left-7&&a.right<=b.right+7})"
            for i in q.evaluate("[...TASKS.map(t=>t.id).filter(i=>i!=='enforce'),'all',...WC_ENF]"):
                q.evaluate("i=>{state.guide.work=i;state.guide.br=WC_MAP[i]?.[1]||0;go('guide')}",i);a=q.evaluate(fit) and q.locator('.wf-node').count()>2;r.append(a or print('카드',w,i))
            q.evaluate("state.guide.work='usepart';go('guide')");r+=['가사용승인신청서' in q.inner_text('.wc-facts'),q.locator('#guideFacility').count()==0];q.locator('.wc-ref .ref').first.click();r.append(q.locator('#lawDialog').is_visible());q.keyboard.press('Escape')
            # 들어간 자리로 돌아오고, 메뉴를 누르면 첫 화면
            q.evaluate("menuHome('guide');go('guide')");q.click('[data-situ="검사·처분"] summary');q.wait_for_timeout(1300);y=q.evaluate('scrollY');q.click('[data-wc=all]');q.wait_for_timeout(250);q.locator('[data-wc=crime]').scroll_into_view_if_needed();q.wait_for_timeout(100);y2=q.evaluate('scrollY');q.click('[data-wc=crime]');q.wait_for_timeout(250)
            q.click('[data-wc-back]');q.wait_for_timeout(350);r.append(abs(q.evaluate('scrollY')-y2)<=2 and q.inner_text('h1')=='처분 종류 한눈에 보기');q.go_back();q.wait_for_timeout(350);r.append(abs(q.evaluate('scrollY')-y)<=2 and q.locator('[data-situ="검사·처분"][open]').count()==1)
            q.click('[data-wc=all]');q.wait_for_timeout(200);q.evaluate("go('calc')");q.wait_for_timeout(200);q.evaluate("document.querySelector('#nav [data-view=guide]').click()");q.wait_for_timeout(300);r.append(q.locator('.wc-s').count()==5 and q.locator('.wc-s[open]').count()==0)
            q.click('[data-wc-tab=fac]');r.append(q.locator('#guideFacility').count()==1)
            q.click('[data-wc-tab=std]');q.click('.fc-pick [data-std=fire]');q.locator('.fc-chips .btn',has_text='제3류').first.click();r+=[q.locator('#guideFacility').count()==0,'마른모래' in q.inner_text('.fc-fit.ok') and '물분무' in q.inner_text('.fc-fit.no')];q.locator('.fc-kit summary').nth(2).click();q.wait_for_timeout(300);r+=['7.8㎥' in q.inner_text('.fc-kit[open]'),q.evaluate(fit)];q.click('.fc-pick [data-std=fac]');r.append(q.locator('#guideFacility').count()==1);c8.close()
        return all(r) or bool(print('업무별 흐름도',r))
    test('업무별·처분별 흐름도: 폰·태블릿·PC 표시와 전환',wflow)
    def lawfind():
        r=[]
        for w in (360,768,1280):
            c8,q=page(w,780);fit="document.documentElement.scrollWidth<=innerWidth";q.evaluate("go('lawfind')");r+=[q.locator('.lf-law').count()==14,q.evaluate(fit)]
            q.locator('.lf-law[data-law=R] summary').click();q.wait_for_timeout(1300);r+=[q.locator('.lf-law[data-law=R] [data-lf]').count()>110,q.evaluate(fit)]
            q.fill('#lawSearch','인화방지망');q.wait_for_timeout(300);r+=[q.locator('.lf-card').count()==1,q.locator('.lf-snip mark').count()==2]
            q.locator('.lf-card [data-lf]').click();q.wait_for_timeout(200);see="(m=>{const a=m.getBoundingClientRect(),b=document.querySelector('#lawScroll').getBoundingClientRect();return a.top>=b.top&&a.bottom<=b.bottom})(document.querySelector('mark.now'))"
            r+=[q.inner_text('#lfPos')=='1 / 2',q.evaluate(see)];q.click('[data-lf-go="1"]');r+=[q.inner_text('#lfPos')=='2 / 2',q.evaluate(see)];q.go_back();q.wait_for_timeout(300);r+=[not q.locator('#lawDialog').is_visible(),q.input_value('#lawSearch')=='인화방지망']
            q.fill('#lawSearch','방유제');q.wait_for_timeout(300);n=q.locator('.lf-card').count();q.locator('[data-lf-kind=별표]').click();r+=[0<q.locator('.lf-card').count()<n,q.evaluate(fit)]
            q.fill('#lawSearch','별표 17');q.wait_for_timeout(300);q.locator('.lf-card [data-lf]').first.click();q.wait_for_timeout(200);r+=['원문 보기' in q.inner_text('.lawhead-act a'),q.locator('.lf-table').count()>5,q.evaluate("(d=>d.scrollWidth<=d.clientWidth+1)(document.querySelector('#lawScroll'))"),q.evaluate("document.querySelector('#lawBody').getBoundingClientRect().bottom<=innerHeight")];q.keyboard.press('Escape')
            q.evaluate("go('forms')");q.fill('#formSearch','인화방지망');q.wait_for_timeout(200);r+=[q.locator('#guideBody .lf-snip mark').count()>=1,q.evaluate(fit)];q.locator('#guideBody button.lf-snip').first.click();q.wait_for_timeout(200);r+=[q.inner_text('#lfPos')=='1 / 2',q.evaluate(see)];q.keyboard.press('Escape');q.wait_for_timeout(200);q.evaluate("go('lawfind')");q.wait_for_timeout(200)
            q.fill('#lawSearch','없는말');q.wait_for_timeout(300);r.append('결과가 없습니다' in q.inner_text('#lawFound'));c8.close()
        return all(r) or bool(print('법령 찾기',r))
    test('법령 찾기: 검색, 찾은 자리 이동, 종류 고르기, 표, 뒤로가기',lawfind)
    def manual():
        r=[]
        for w in (360,768,1280):
            c8,q=page(w,780);q.evaluate("go('manual')");r+=[q.locator('.man').count()==9,q.locator('.man-sub').count()==35,q.locator('.man[open]').count()==0,'PPT로 받기' in q.inner_text('main')]
            q.locator('[data-man=cases]>summary').click();q.wait_for_timeout(1300);q.locator('[data-sub=basic]>summary').click();q.wait_for_timeout(1300);q.locator('[data-sub=facility]>summary').click();q.wait_for_timeout(1300);r+=[q.locator('.man[open]').count()==1,q.locator('.man-sub[open]').count()==1,q.evaluate("(t=>t>=40&&t<230)(document.querySelector('[data-sub=facility]').getBoundingClientRect().top)"),q.evaluate("(i=>i.complete&&i.naturalWidth>700)(document.querySelector('[data-sub=facility] img'))"),q.locator('[data-sub=facility] .man-pic i').count()==4]
            q.evaluate("document.querySelectorAll('.man,.man-sub').forEach(d=>d.open=true)");r.append(q.evaluate("document.documentElement.scrollWidth<=innerWidth"));q.locator('[data-sub=menu] [data-to=tools]').click();r.append(q.evaluate("state.view")=='tools');c8.close()
        return all(r) or bool(print('설명서',r))
    test('사용설명서: 그림·번호·메뉴 바로 가기',manual)
    def unknown():
        r=[]
        for w in (360,1280):
            cx,q=page(w,900);q.evaluate("newCase('install');Object.assign(active(),{facility:'1',materials:[{mid:'34',d:'1000',q:'20000',confirm:true}]});state.step=1;render()")
            r.append(q.locator('.unk').count()==0);q.click('[data-cond=high][data-v=unk]');q.click('[data-cond=floor][data-v=unk]');q.wait_for_timeout(100)
            s=q.locator('.needs').first.inner_text();r+=[q.locator('[data-cond][data-v=unk].on').count()==2,'확인하면 달라질 수 있음' in s,'모름: ' not in s,'연면적 500㎡ 이상에 해당하면' in s,q.evaluate("document.documentElement.scrollWidth<=innerWidth")]
            q.evaluate("state.step=2;render()");r.append('연면적 500㎡ 이상에 해당하면' in q.inner_text('main'))
            q.evaluate("state.step=1;render()");q.fill('input[data-cond=floor]','1200');q.wait_for_timeout(100);r+=['연면적 500㎡ 이상에 해당하면' not in q.locator('.needs').first.inner_text(),'on' not in (q.get_attribute('[data-cond=floor][data-v=unk]','class') or '')];cx.close()
        return all(r) or bool(print('모름',r))
    test('시설 조건 「모름」: 결과·체크리스트에 달라질 수 있는 기준 표시',unknown)
    def opened():
        r=[]
        for w in (360,1280):
            c8,q=page(w,780);top="s=>(t=>t>=40&&t<200)(document.querySelector(s).getBoundingClientRect().top)"
            q.evaluate("state.guide.tab='duty';state.guide.flow='work';go('guide')");q.locator('.wc-s summary').nth(1).click();q.wait_for_timeout(900);q.locator('.wc-s summary').nth(3).click();q.wait_for_timeout(1400);r+=[q.evaluate(top,'.wc-s:nth-child(4)') or q.evaluate('innerHeight+scrollY>=document.documentElement.scrollHeight-2'),q.locator('.wc-s[open]').count()==1]
            q.locator('.wc-s summary').nth(3).click();q.wait_for_timeout(300);r.append(q.locator('.wc-s[open]').count()==0)
            q.evaluate("state.guide.tab='std';state.guide.facility='3';go('guide')");q.locator('.guide-part summary').nth(3).click();q.wait_for_timeout(1400);r.append(q.evaluate("(t=>t>=40&&t<200)(document.querySelectorAll('.guide-part')[3].getBoundingClientRect().top)"));q.locator('.guide-part summary').nth(4).click();q.wait_for_timeout(900);r.append(q.locator('.guide-part[open]').count()==2);c8.close()
        return all(r) or bool(print('목록 이동',r))
    test('접이식 목록을 누르면 제목이 화면 위로 이동',opened)
    def steady():
        JS="""async([open,sel,pos])=>{[...document.querySelectorAll('.flow-stage')].forEach((d,i)=>d.open=i===open);const t=document.querySelector(sel);scrollTo({top:scrollY+t.getBoundingClientRect().top-pos,behavior:'instant'});await new Promise(r=>setTimeout(r,100));let q=t.getBoundingClientRect().top,j=0;t.click();const t0=performance.now();while(performance.now()-t0<1400){await new Promise(requestAnimationFrame);const y=t.getBoundingClientRect().top;j=Math.max(j,Math.abs(y-q));q=y}return j}"""
        r=[]
        for w in (390,1280):
            c8,q=page(w,800);q.evaluate("state.guide.tab='duty';state.guide.flow='fac';state.guide.facility='3';go('guide')")
            for a in ([0,'#flow3 summary',500],[2,'#flow4 summary',600],[4,'#flow0 summary',500],[4,'[data-flow="1"]',300]):r.append(q.evaluate(JS,a))
            q.evaluate("state.guide.flow='work';go('guide')")
            for a in ([0,'.wc-s:nth-child(3) summary',500],[3,'.wc-s:nth-child(2) summary',600]):r.append(q.evaluate(JS,a))
            c8.close()
        return all(x<150 for x in r) or bool(print('튐',r))
    test('목록을 펼칠 때 누른 자리에서 튀지 않고 출발',steady)
    # 뒤로가기
    c,g=page(360,780);J=g.evaluate;V=lambda:J("state.view+(state.view==='case'?state.step:'')")
    def back(n=1):
        for _ in range(n):J("history.back()");g.wait_for_timeout(150)
        return V()
    def go(sel):g.click(sel);g.wait_for_timeout(120)
    def b1():
        go('main [data-action=new-menu]');go('main [data-action=new-case][data-id=install]')
        for i in (1,2,3):go(f'main .step[data-step="{i}"]')
        go('main [data-action=report]');r=[V()]+[back() for _ in range(6)];return r==['report','case3','case2','case1','case0','tasks','home'] or print(r)
    test('뒤로가기: 단계별로 되돌아가 홈까지',b1)
    def b2():
        go('#menu');a=J("$('#sidebar').classList.contains('open')");x=back();shut=not J("$('#sidebar').classList.contains('open')");go('#menu');go('#closeMenu');g.wait_for_timeout(150);n=J("history.state.nav.idx+'|'+!!history.state.nav.ov")
        go('#menu');go('#nav [data-view=guide]');go('#menu');go('#nav [data-view=sources]');r=[back(),back()];return (a and shut and x=='home' and n=='0|false' and r==['guide','home']) or print(a,shut,x,n,r)
    test('뒤로가기: 열린 업무 메뉴부터 닫고, 메뉴 이동은 한 번에 복귀',b2)
    def b3():
        J("openDialog('share')");g.wait_for_timeout(100);x=back();shut=not J("$('#installDialog').open");J("openDialog('share')");g.wait_for_timeout(100);go('#installDialog [data-install=close]');g.wait_for_timeout(150);return (shut and x=='home' and J("!history.state.nav.ov")) or print(shut,x)
    test('뒤로가기: 열린 설치 창부터 닫음',b3)
    def b4():
        go('#menu');go('#nav [data-view=tools]');go('main [data-tab=ratio]');go('main [data-tab=temp]');go('#menu');go('#nav [data-view=sources]');x=back()+J("state.tools");y=back();return (x=='toolstemp' and y=='home') or print(x,y)
    test('뒤로가기: 화면 안 탭은 쌓지 않고 마지막 탭으로 복귀',b4)
    for ww,hh,nm in ((360,780,'휴대폰'),(1280,800,'PC')):
        def law(ww=ww,hh=hh):
            c4,q=page(ww,hh);q.evaluate("newCase('enforce');Object.assign(active(),{disposition:'시정명령',violation:'m1'});state.step=2;render()");q.click('main [data-law=P][data-part="제13조"]');q.wait_for_timeout(150);t=q.inner_text('#lawBody');top=q.evaluate("$('#lawDialog h2').getBoundingClientRect().top");a='제13조(소방검사 결과조치)' in t and '재차 시정명령' in t and 0<=top<hh and q.evaluate("$('#lawDialog').scrollWidth<=$('#lawDialog').clientWidth+1")
            q.evaluate("history.back()");q.wait_for_timeout(200);b2=not q.evaluate("$('#lawDialog').open") and q.evaluate("state.view+state.step")=='case2'
            q.evaluate("openLawText('O','제11조제4·5항')");q.wait_for_timeout(200);b3=q.locator('#lawBody .hit').count()==1 and q.locator('#lawBody .hit p').count()==6 and q.evaluate("(()=>{const b=$('#lawScroll').getBoundingClientRect(),h=$('#lawBody .hit').getBoundingClientRect();return h.top>=b.top&&(h.top-b.top<=40||h.bottom<=b.bottom+1||$('#lawScroll').scrollTop+$('#lawScroll').clientHeight>=$('#lawScroll').scrollHeight-2)})()");q.click('#lawDialog [data-action=law-text-close]');q.wait_for_timeout(150);b3=b3 and not q.evaluate("$('#lawDialog').open");c4.close();return (a and b2 and b3) or print(a,b2,b3,top)
        test('조문 바로 열기('+nm+'): 처리규정 제13조가 맨 위에, 뒤로가기로 닫힘',law)
    def b5():
        J("newCase('install')");g.wait_for_timeout(100);go('main .step[data-step="3"]')
        for _ in range(3):go('main [data-action=report]');go('.print-actions [data-action=step]');g.wait_for_timeout(150)
        r=[V(),back(),J("history.state.nav.idx")];r2=back();return (r[:2]==['case3','case0'] and not r2.startswith('case')) or print(r,r2)
    test('뒤로가기: 두 화면을 오가도 기록이 쌓이지 않음',b5)
    def b6():
        J("go('home')");g.wait_for_timeout(200);J("newCase('closure')");g.wait_for_timeout(100);go('main .step[data-step="2"]');J("openCases()");g.wait_for_timeout(100);J("(i=>{state.cases=state.cases.filter(x=>x.id!==i);state.active=null;mark();render()})(state.active)");g.wait_for_timeout(100);x=back();g.wait_for_timeout(400);return V()=='home' or print(x,V())
    test('뒤로가기: 지운 검토 건은 건너뜀',b6)
    def b7():
        J("go('sources')");g.wait_for_timeout(400);J("scrollTo(0,600)");g.wait_for_timeout(200);y=J("scrollY");J("go('tools')");g.wait_for_timeout(150);z=J("scrollY");back();return (y>300 and z==0 and abs(J("scrollY")-y)<5) or print(y,z,J("scrollY"))
    test('뒤로가기: 보던 위치로 복귀',b7)
    def b8():
        J("newCase('enforce')");g.wait_for_timeout(100);g.select_option('[data-field=disposition]','시정명령');g.select_option('[data-field=violation]','m1');g.fill('[data-field=due]','2026-12-30');go('main .step[data-step="2"]');t=g.inner_text('main');a='2027. 1. 6.까지 확인' in t and '업무 진행 순서' in t;g.locator('.checkconfirm').first.click();back();v=g.input_value('[data-field=violation]');J("history.forward()");g.wait_for_timeout(150);return (a and v=='m1' and J("progress(active()).done")==1 and g.locator('.flowstep.done').count()==1) or print(a,v)
    test('시정명령: 이행 확인일 계산, 뒤로·앞으로 가도 입력 유지',b8)
    def b9():
        c9=b.new_context(viewport={'width':360,'height':780});q=c9.new_page();q.goto('about:blank');q.goto(g.url);q.wait_for_timeout(300);K=q.evaluate;W=lambda:K("state.view+(getComputedStyle($('#toast')).display==='block'&&$('#toast').textContent.includes('한 번 더')?'!':'')")
        def bk():K("$('#toast').style.display='none'");K("history.back()");q.wait_for_timeout(250)
        r=[];q.click('main h1');bk();r.append(W());q.click('main h1');bk();r.append(W());q.click('main h1')
        q.click('#menu');q.wait_for_timeout(150);bk();r.append(W());q.click('main [data-action=new-menu]');q.wait_for_timeout(150);q.click('main [data-action=new-case]');q.wait_for_timeout(150);q.click('main .step[data-step="2"]');q.wait_for_timeout(150);q.click('#menu');q.wait_for_timeout(150);q.click('#nav [data-view=home]');q.wait_for_timeout(300);r.append(W());bk();r.append(W());bk();r.append(q.url)
        q.goto(g.url);q.wait_for_timeout(300);q.click('main h1');K("(async()=>{newCase('install');for(let i=1;i<70;i++){state.step=i%4;render()}})()");q.wait_for_timeout(300);K("go('home')");q.wait_for_timeout(3000);z=K("history.state.nav.key+history.state.nav.idx+navWaiting");q.click('main h1');bk();r.append(z+W());q.goto(g.url);q.wait_for_timeout(200)
        q.click('main h1');q.click('main [data-action=new-menu]');q.wait_for_timeout(150);q.reload();q.wait_for_timeout(500);q.click('main h1');bk();r.append(W())
        c9.close();r,r2=r[:6],r[6:];r=r if r2==['home00home!','home!'] else r+r2;return r==['home!','home!','home','home','home!','about:blank'] or print(r)
    test('뒤로가기: 홈에서는 안내 후 두 번째에 종료, 예전 화면으로 가지 않음',b9)
    c.close()
    # 앱 업데이트 한 줄: 휴대폰 웹은 바뀐 내용만, 닫으면 다시 안 나옴
    def update():
        c9=b.new_context(viewport={'width':390,'height':800},has_touch=True,timezone_id='Asia/Seoul',user_agent=AND);q=c9.new_page();q.add_init_script("try{if(!localStorage.getItem('hazmat-review:v1:prefs'))localStorage.setItem('hazmat-review:v1:prefs','{\"installNo\":true}')}catch(e){}");q.goto(web);q.wait_for_timeout(1500);q.evaluate("document.querySelector('#installDialog').close()")
        t=q.inner_text('#upNews');r=['업데이트' in t,'새 파일' not in t,'새 버전' not in t,q.evaluate("ordNews.nextElementSibling.id")=='upNews']
        q.click('#upNews .strip-go');q.wait_for_timeout(2200);r+=[q.evaluate("state.view")=='sources',0<=q.evaluate("Math.round(appUpdates.getBoundingClientRect().top)")<700,q.locator('#appUpdates li').count()>=3,'새 파일' not in q.inner_text('#appUpdates')]
        q.go_back();q.wait_for_timeout(900);r.append(q.locator('#upNews').count()==1);q.click('#upNews .strip-x');q.wait_for_timeout(1300);r+=[q.locator('#upNews').count()==0,q.locator('#ordNews').count()==1];q.reload();q.wait_for_timeout(700);r.append(q.locator('#upNews').count()==0)
        q.goto(web+('&' if '?' in web else '?')+'pcfile');q.wait_for_timeout(700);r+=[q.locator('#installDialog[open]').count()==1,'새 파일 받기' in q.inner_text('#installDialog')];c9.close();return all(r) or (print(r) or False)
    test('앱 업데이트: 휴대폰 웹은 바뀐 내용만 알리고 닫으면 다시 안 나옴, 개정 내역에서 다시 보기',update)
    # 첫 화면: 구성이 끝나기 전에는 아무것도 보이지 않고, 보인 뒤에는 자리가 밀리지 않는다
    def first():
        r=[]
        for w,lt in ((1440,0),(390,0),(1440,1)):
            c9=b.new_context(viewport={'width':w,'height':900},timezone_id='Asia/Seoul');q=c9.new_page()
            q.add_init_script("window.__s=0;new PerformanceObserver(l=>l.getEntries().forEach(e=>__s+=e.value)).observe({type:'layout-shift',buffered:true});"+("try{localStorage.setItem('hazmat-review:v1:prefs','{\"appearance\":\"light\"}')}catch(e){}" if lt else ""))
            q.goto(url);q.wait_for_timeout(1500);r.append(q.evaluate("[document.documentElement.className,getComputedStyle(document.body).visibility,document.body.dataset.appearance,__s<.001].join()")==',visible,'+('light' if lt else 'dark')+',true');c9.close()
        return all(r) or (print(r) or False)
    test('첫 화면: 구성이 끝난 뒤 한 번에 보이고 자리가 밀리지 않음',first)
    # 개정 소식 한 줄과 대비표 넘기기
    def strip():
        c9,q=page(390,800,has_touch=True);K=q.evaluate;top="document.querySelector('main').offsetTop";t0=K(top);q.wait_for_timeout(1500);r=[t0==K(top),'일 남음' in q.inner_text('#ordNews'),K("!document.querySelector('.desk-notice')")]
        q.click('#ordNews .strip-go');q.wait_for_timeout(2300);y=K("Math.round(lawCompare.getBoundingClientRect().top)");r+=[K("state.view=='sources'&&!document.querySelector('#ordNews')"),50<y<110]
        d=q.locator('.cmp-art').nth(1);d.locator('summary').click();q.wait_for_timeout(300);n=lambda:d.locator('.cmp-nav span').inner_text();a=n();d.locator('.cmp-nav button').nth(1).click();q.wait_for_timeout(800);r+=[a.startswith('1 /'),n().startswith('2 /'),d.locator('.cmp-row.on').count()==1,K("document.documentElement.scrollWidth")<=390]
        q.go_back();q.wait_for_timeout(900);r+=[q.locator('#ordNews').count()==1,q.locator('#ordNews .strip-x').count()==0];K("setPref('ordNews','before')");q.reload();q.wait_for_timeout(500);r.append(q.locator('#ordNews').count()==1)
        c9.close();return all(r) or (print(r,y) or False)
    test('개정 소식 한 줄: 버튼이 밀리지 않고, 대비표로 이동·넘기기·시행 전에는 닫는 단추 없이 계속 보임',strip)
    def strip2():
        r=[]
        for day,want in (('2027-02-16T09:00:00+09:00',1),('2027-02-17T09:00:00+09:00',1),('2027-05-18T09:00:00+09:00',1),('2027-05-19T09:00:00+09:00',0)):
            c9=b.new_context(viewport={'width':1200,'height':800},locale='ko-KR',timezone_id='Asia/Seoul');q=c9.new_page();q.clock.set_fixed_time(day);q.goto(url);q.evaluate("setPref('ordNews','before')");q.reload();q.wait_for_timeout(300);r.append(q.locator('#ordNews').count()==want and q.locator('#ordNews .strip-x').count()==(want if day>='2027-02-17' else 0))
            if day[:10]=='2027-02-17':q.click('#ordNews .strip-x');q.wait_for_timeout(1300);q.reload();q.wait_for_timeout(300);r.append(q.locator('#ordNews').count()==0)
            c9.close()
        return all(r) or (print(r) or False)
    test('개정 소식: 시행일부터는 닫을 수 있고 닫으면 다시 안 나옴, 시행 90일 뒤에는 없음',strip2)
    # 화면
    for lab,w,h in (('폰360',360,780),('태블릿768',768,1024),('PC1440',1440,900)):
        c,g=page(w,h,device_scale_factor=1.5 if w<800 else 1);J=g.evaluate
        if w<700:test('모바일 메뉴로 이동',lambda:(g.click('#menu'),g.click('#nav [data-view=tools]'),J("state.view=='tools'&&!$('#sidebar').classList.contains('open')"))[-1])
        J("newCase('install');(c=>{c.facility='3';c.samePlace='yes';c.materials=[{mid:'31',d:'200',q:'600000',confirm:false}]})(active())")
        for mode in ('dark','light'):
            J(f"setAppearance('{mode}')")
            for v,s in (('home',0),('tasks',0),('calc',0),('case',0),('case',1),('case',2),('case',3),('cases',0),('tools',0),('sources',0),('report',0)):
                J(f"state.step={s};go('{v}')");g.wait_for_timeout(300)
                m=J("""()=>({x:document.documentElement.scrollWidth-innerWidth,s:[...document.querySelectorAll('button,a,select,label.btn,.checkconfirm,main input:not([type=checkbox])')].filter(e=>{const r=e.getBoundingClientRect();return r.width>2&&r.height<43.5&&getComputedStyle(e).visibility!='hidden'}).map(e=>(e.innerText||e.dataset.field||e.id).slice(0,12)+Math.round(e.getBoundingClientRect().height)),i:[...document.querySelectorAll('main input:not([type=checkbox]),main select,main textarea')].some(e=>parseFloat(getComputedStyle(e).fontSize)<16)})""")
                test(f'{lab} {mode} {v}{s}: 넘침 없음·터치 44px·입력 16px',lambda m=m:(m['x']<=0 and not m['s'] and not m['i']) or (print(m['x'],m['s'][:5],m['i']) or False))
                if shots:g.screenshot(path=str(shots/f'{lab}_{mode}_{v}{s}.png'))
        if w>1000:
            g.pdf(path=str((shots or Path('/tmp'))/'print.pdf'),format='A4',print_background=True)
        c.close()
    test('콘솔·스크립트 오류 0건',lambda:not errs or errs[:3]);b.close()
o={'method':'Playwright Chromium 실제 클릭·입력','passed':sum(x['pass'] for x in res),'total':len(res),'results':res}
(root/'test-browser-results.json').write_text(json.dumps(o,ensure_ascii=False,indent=2));print(o['passed'],'/',o['total']);sys.exit(o['passed']!=o['total'])

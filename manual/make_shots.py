"""사용설명서 화면 만들기: 실제 앱(index.html)을 열어 찍고, 설명 번호를 붙일 자리를 shots.json에 적는다. 앱 화면이 바뀌면 다시 실행한다."""
import json,io,os
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
R=Path(__file__).resolve().parent;C=json.loads((R/'content.json').read_text())
M="const m={mid:'34',d:'1000',q:'20000',confirm:true};"
NEW=lambda t,f='':"newCase('"+t+"');"+M+"Object.assign(active(),{label:'연습용 옥내저장소',"+f+"});"
# id: (화면 만들기, 맨 위에 올 요소, [번호를 붙일 요소…])
S={
'home':("go('home')",None,['#menu','.hero .primary','.desk-status [data-filter=open]','.desk-actions h2']),
'tasks':("go('tasks')",'.card',['#taskSearch','[data-group="허가·검사"]','[data-id=install]']),
'basic':(NEW('install',"procId:'installNormal',receipt:'2027-01-04T10:00'")+"state.step=0;render()",'#workbody .card',['[data-field=label]','[data-field=basis]','[data-field=procId]','[data-dt=d]']),
'facility':(NEW('install',"facility:'2',materials:[m]")+"state.step=1;render()",'#workbody .card',['[data-mat=mid]','[data-mat=q]','[data-action=pack-add]','.ratio-display .bigvalue']),
'cond':(NEW('install',"facility:'1',materials:[m],cond:{floor:'300',high:'unk',tank:'no'}")+"state.step=1;render()",'.conds',['[data-cond=floor]','[data-cond=high]','[data-cond=high][data-v=unk]','.unk b']),
'check':(NEW('install',"facility:'2',materials:[m]")+"state.step=2;render()",'#workbody h3',['.check .checktitle','.check .ref','.check .checkconfirm','.check .check-toggle']),
'result':(NEW('install',"facility:'2',materials:[m]")+"checklist(active()).forEach(a=>active().checks[a.id]={status:'ok',note:''});active().procId='installNormal';active().receipt='2027-01-04T10:00';state.step=3;render()",'[data-action=copy-keys]',['.result-h h3','[data-action=finish]','[data-action=report]','[data-action=report-xlsx]']),
'cases':("state.cases=[];"+NEW('install')+NEW('closure').replace('연습용 옥내저장소','연습용 지하탱크').replace('const m','var m2').replace('newCase','newCase')+"active().status='진행 중';openCases()",None,['.resume .primary','[data-filter=fix]','[data-action=open-case]']),
'inspect':(NEW('inspection',"facility:'2',materials:[m]")+"state.step=2;render();const a=checklist(active()).filter(x=>x.stage===0);active().checks[a[0].id]={status:'ok',note:''};render()",'.site',['[data-stage="1"]','.site-item .s-ok','.site-item .check-toggle']),
'penalty':("newCase('enforce');Object.assign(active(),{label:'연습용 신고 지연',disposition:'과태료',violation:'f4',degree:'2'});state.step=0;render()",'[data-field=label]',['[data-field=disposition]','[data-field=violation]','[data-field=degree]','#penaltyBox .bigvalue']),
'order':("newCase('enforce');Object.assign(active(),{label:'연습용 신고 지연',disposition:'과태료',violation:'f4',degree:'2'});state.step=2;render()",'.flowstep:nth-child(3)',['.flowstep:nth-child(3) .flowhint','.flowstep:nth-child(4) .who','.flowstep:nth-child(3) .checkconfirm']),
'flow':("state.guide={...state.guide,tab:'duty',flow:'work',work:'all'};go('guide')",'.wc-leg',['.wc-leg','.wf-br h4','.wc-ref h2']),
'calc':("state.standalone=blankCalc();Object.assign(state.standalone,{facility:'2',permitMode:'permitted',materials:[{mid:'34',d:'1000',q:'20000',confirm:true}]});go('calc')",'.ratio-display',['.ratio-display .bigvalue','.assessment-panel [data-field=facility]']),
'tools':("state.tools='deadline';state.toolValues={...state.toolValues,deadline:'2',date:'2027-01-04'};go('tools')",None,['[data-action=tool-tab]','[data-tool=date]','.deadline-panel .bigvalue']),
'guide':("state.guide={...state.guide,tab:'duty',flow:'fac',work:'',facility:'2'};go('guide')",'.wc-tabs',['[data-wc-tab=fac]','#guideFacility','.flow-node']),
'work':("state.guide={...state.guide,tab:'duty',flow:'work',work:'',situ:'허가·검사'};go('guide')",None,['[data-wc-tab=work]','.wc-s summary b','[data-wc=install] b']),
'card':("state.guide={...state.guide,tab:'duty',flow:'work',work:'install'};go('guide')",None,['.wc-sum h2','.wc-go .btn','.wc-sum+.card h2']),
'std':("state.guide={...state.guide,tab:'std',work:'',facility:'10'};go('guide');document.querySelectorAll('.guide-part')[1].open=true",'.wc-tabs',['[data-wc-tab=std]','.guide-part:nth-of-type(2) summary','[data-action=guide-open]']),
'fire':("state.guide={...state.guide,tab:'std',work:'',facility:'0',fit:9};go('guide')",'.wc-tabs',['[data-std=fire]','.fc-chips .btn.on','.fc-fit.ok h3']),
'forms':("state.guide={...state.guide,q:'안전관리자 선임신고서'};go('forms')",None,['#formSearch','.form-get .btn:nth-child(1)','.form-get .btn:nth-child(2)','.form-get .directlink,.form-get a:last-child']),
'group':("state.guide={...state.guide,q:''};go('forms');document.querySelector('.form-group').open=true",None,['.form-group summary','.guide-key']),
'find':("state.lawFind={q:'방유제',kind:'',max:20};go('lawfind')",None,['#lawSearch','.lf-kinds .btn:nth-child(2)','.lf-card strong']),
'read':("state.lawFind={q:'인화방지망',kind:'',max:20};go('lawfind');document.querySelectorAll('[data-lf]')[0].click()",None,['mark.now','[data-lf-go]','.lawhead-act a']),
'law':("go('sources')",'.card .card:nth-of-type(2),main .tag.warn',['main .tag.warn','#lawCompare h2']),
}
ids=[c['id'] for p in C['parts'] for c in p['chapters'] if 'steps' in c and c.get('img')!='qr'];assert set(ids)==set(S),set(ids)^set(S)
steps={c['id']:len(c['steps']) for p in C['parts'] for c in p['chapters'] if 'steps' in c}
W,H=390,800;out={}
with sync_playwright() as p:
    b=p.chromium.launch(args=['--lang=ko-KR'],env={**os.environ,'LANG':'ko_KR.UTF-8','LANGUAGE':'ko'})
    for k in ids:
        js,top,marks=S[k];g=b.new_context(viewport={'width':W,'height':H},device_scale_factor=2,locale='ko-KR',reduced_motion='reduce',timezone_id='Asia/Seoul').new_page()
        g.goto((R.parent/'index.html').as_uri());g.wait_for_timeout(300);g.evaluate('()=>{'+js+'}');g.wait_for_timeout(250)
        g.evaluate("s=>{const h=document.querySelector('.top').offsetHeight,w=document.querySelector('.wf-head')?.offsetHeight||0;document.querySelectorAll('.strip').forEach(x=>x.remove());const e=s&&document.querySelector('main '+s);scrollTo({top:e?e.getBoundingClientRect().top+scrollY-h-w-10:0,behavior:'instant'});document.activeElement?.blur()}",top);g.wait_for_timeout(200)
        assert len(marks)==steps[k],k
        pos=[]
        for m in marks:
            r=g.evaluate("s=>{const e=[...document.querySelectorAll(s)].find(x=>x.offsetParent);if(!e)return null;const r=e.getBoundingClientRect();return [r.left,r.top,r.height,/^(BUTTON|INPUT|SELECT|LABEL|A|SUMMARY)$/.test(e.tagName)||e.classList.contains('stat')||e.classList.contains('checkconfirm')]}",m)
            if not r or not(0<=r[1]<H-10):print('!',k,m,r);r=r or [0,0,0,0]
            x,y=(r[0]+2,r[1]+2) if r[3] else (r[0]-13,r[1]+min(r[2],44)/2)  # 단추·칸은 왼쪽 위 모서리, 글은 글자 앞
            pos.append([round(max(13,x)/W*100,1),round(y/H*100,1)])
        im=Image.open(io.BytesIO(g.screenshot())).convert('RGB');im.save(R/'shots'/(k+'.webp'),quality=70,method=6);im.save(R/'shots'/(k+'.jpg'),quality=86);out[k]=pos;g.context.close()
(R/'shots.json').write_text(json.dumps(out,ensure_ascii=False));print(sum(f.stat().st_size for f in (R/'shots').glob('*.webp'))//1024,'KB')

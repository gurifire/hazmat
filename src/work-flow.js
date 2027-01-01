/* 업무별·처분별 흐름도. 업무흐름 및 기준 메뉴의 업무별 흐름도에 나온다.
   단계: [그림, 이름, 설명, 담당]. 담당: 없음=우리 부서, in=우리 부서 결재, sb=사법담당자, sbin=사법담당자 결재, gw=관계인. 기한·처리기간은 앱 값(법령 자동 반영)을 쓴다. */
const WORK_ICON={
 doc:FLOW_ICON.plan,ok:FLOW_ICON.done,cal:FLOW_ICON.use,loop:FLOW_ICON.change,
 man:'<circle cx="26" cy="17" r="7"/><path d="M12 42c0-9 6-14 14-14s14 5 14 14M20 14h12"/>',
 find:'<circle cx="23" cy="23" r="12"/><path d="M32 32l10 10M18 23l4 4 7-8"/>',
 mail:'<rect x="9" y="14" width="34" height="25" rx="3"/><path d="M10 17l16 12 16-12"/>',
 talk:'<path d="M10 12h32v22H25l-9 8v-8h-6z"/><path d="M18 20h16M18 26h10"/>',
 stop:'<path d="M19 9h14l10 10v14L33 43H19L9 33V19z"/><path d="M20 20v12M32 20v12"/>',
 warn:'<path d="M26 9l18 32H8z"/><path d="M26 21v9M26 35v1"/>',
 won:'<circle cx="26" cy="26" r="17"/><path d="M17 20l4 13 5-11 5 11 4-13M16 25h20"/>',
 cone:'<path d="M22 10h8l8 29H14zM10 41h32M19 21h14M17 30h18"/>',
 end:'<path d="M14 43V9M14 11h23l-6 8 6 8H14"/>',
 swap:'<path d="M11 19h28l-7-7M41 33H13l7 7"/>',
 gavel:'<path d="M20 12l14 14M16 16l14 14M27 9l-9 9M37 19l-9 9M23 23L10 38M26 42h17"/>',
 calc:'<rect x="14" y="9" width="24" height="34" rx="3"/><path d="M19 16h14M19 24h2M25 24h2M31 24h2M19 30h2M25 30h2M31 30h2M19 36h2M25 36h8"/>',
 cuff:'<circle cx="18" cy="30" r="9"/><circle cx="35" cy="30" r="9"/><path d="M18 21c0-6 17-6 17 0"/>',
 sign:'<path d="M14 9h17l7 7v11M14 9v34h12M19 21h12M19 28h7"/><path d="M29 42l2-7 10-10 5 5-10 10z"/>',
 send:'<path d="M9 25L43 10 33 42 24 30z"/><path d="M24 30L43 10M24 30v11l5-6"/>',
 tool:'<path d="M30 12a9 9 0 0 0-8 12L10 36l6 6 12-12a9 9 0 0 0 12-10l-6 5-6-2-1-6z"/>'};
const HEARING_URL='https://www.law.go.kr/자치법규/경기도청문실시에관한조례';
// 흐름도 하나: {id, t:제목, r:근거, n:단계들} 또는 {q:물음, b:[[갈래 이름, 단계들]…]}. note는 그림 위 안내.
function workFlows(kind,D=TODAY()){
 const sign=x=>['sign','내부 결재',x,'in'],site=(x='필요하면 현장조사')=>['cone','현장 확인',x],p=id=>flowProc(id,D),day=i=>filingDays(i,D)+'일',ledger=['end','대장 정리','민원정보시스템'],
  ask=['send','처분 요청','사법담당자에게 요청'],pre=['mail','사전통지','의견제출 10일 이상'],preU=['mail','사전통지','의견 10일 이상, 긴급 시 생략'],hear=['talk','의견 검토','타당하면 반영'],sb=x=>[x[0],x[1],x[2],'sb'],rev=D>=REV;
 if(kind==='enforce')return [
  {id:'all',t:'위반을 확인했을 때',r:'P:제13조;L:제12·13조·제33~39조',q:'해당하는 조치는 모두 함께',list:true,b:[['행정처분',[['stop','허가취소·사용정지','위반 차수에 따라'],['won','과징금처분','사용정지 대신','sb'],['doc','시정명령','고치도록 명령']]],['과태료',[['send','처분 요청','사법담당자에게'],sb(pre),['won','부과','서면으로 통지','sb']]],['벌칙',[['send','처분 요청','사법담당자에게'],['cuff','형사입건','수사','sb'],['gavel','송치','검찰로','sb']]]]},
  {id:'stop',g:'행정처분',t:'허가취소·사용정지 등',r:'L:제12조·제29조;R:제25조·별표 2;A:제21~24조·제26조·제35조의2',q:'위반 확인 → 처분 기준 적용(위험물관리법 시행규칙 별표 2)',b:[['사용정지',[sign('검사 결과·처분계획'),pre,['talk','의견 검토','과징금 대체도 검토'],sign('처분 결정'),['doc','처분서 교부','이유·불복방법 안내'],['find','이행 확인','정지기간 준수']]],['허가취소는 청문',[sign('검사 결과·청문계획'),['mail','청문 요청 및 청문 통지','요청: 경기도 법무담당관, 청문 20일 전까지\n통지: 당사자, 10일 전까지'],['talk','청문 실시','조서·의견서 검토'],sign('처분 결정'),['doc','처분서 교부','이유·불복방법 안내'],ledger]]],
   foot:'<p class="muted">청문 요청 근거: <a class="tap" href="'+HEARING_URL+'" target="_blank" rel="noopener noreferrer">경기도 청문실시에 관한 조례</a> 제4조. 요청 기한은 조례 원문에서 확인하세요.</p>'},
  {id:'surcharge',g:'행정처분',t:'과징금처분',r:'L:제13조;R:제26·27조·별표 3의2;A:제21·22조',n:[['stop','사용정지 대상','위험물관리법 제12조 위반'],['find','대체 사유 검토','이용자 불편·공익 우려'],sign('검사 결과·처분 요청'),ask,sb(pre),sb(hear),['sign','부과 결정','금액 산정, 2억원 이하','sbin'],['won','부과 통지','미납하면 징수','sb']]},
  {id:'order',g:'행정처분',t:'시정명령',r:'L:제14조제2항;P:제13조;A:제21·22·24·26조',n:[['warn','위반 확인','소방검사서·사진'],sign('검사 결과·조치계획'),preU,hear,sign('명령 내용·이행기한'),['doc','명령서 교부','불복방법 안내'],['find','이행 확인','기한 다음날부터 5일 이내'],['loop','미이행','처분 요청, 정지·취소, 다시 명령']]},
  {id:'fine',g:'행정벌',t:'과태료',r:'L:제39조;P:제13조;Q:제16조·제17조·제18조·제20조·제21조',n:[['warn','위반 확인','소방검사서·사진'],sign('검사 결과·처분 요청'),ask,sb(pre),['talk','의견 검토','기한 내 내면 감경','sb'],['sign','부과 결정','내부 결재','sbin'],['won','부과 통지','서면으로','sb'],['doc','이의제기 접수','통지받고 60일 이내','sb'],['gavel','법원 통보','이의제기 후 14일 이내','sb']]},
  {id:'crime',g:'행정벌',t:'벌칙',r:'L:제33~38조;P:제13조;J:제245조의10',n:[['warn','위반 확인','증거자료 확보'],['find','적용 조문','위험물관리법 제33~37조'],sign('검사 결과·처분 요청'),ask,['cuff','입건·수사','법인 양벌규정 확인','sb'],['gavel','송치','검찰로','sb']]}];
 return [
  {id:'install',g:'허가·검사',t:'설치허가',n:[['doc','신청 접수','도면·구조설비명세표'],['find','심사','위치·구조·설비 기준'],site(),sign('허가 여부'),['ok','허가 통보',p('installNormal')+', 기술검토서 '+p('installTech').replace('처리 ','')],ledger]},
  {id:'tanktest',g:'허가·검사',t:'탱크안전성능검사',n:[['doc','신청 접수','부속설비 붙이기 전'],['cone','현장 검사','충수·수압'],['find','적부 판정','합격 여부'],sign('검사 결과'),['ok','합격확인증',p('tankBasic')]]},
  {id:'complete',g:'허가·검사',t:'완공검사',n:[['doc','신청 접수','지하탱크는 묻기 전'],['cone','현장 검사','허가 도면과 대조'],['find','적부 판정','부적합은 보완 요구'],sign('검사 결과'),['ok','합격확인증',p('complete')]]},
  {id:'change',g:'허가·검사',t:'변경허가·변경신고',r:T('change').ref+';R:제10조',q:'무엇이 바뀌나요?',b:[['위치·구조·설비',[['doc','변경허가 신청 접수','공사 시작 전\n가사용도 같이 신청 가능'],['find','심사','별표 1의2 대상·시설기준'],site(),sign('허가 여부'),['ok','변경허가 통보',p('changeNormal')+', 기술검토서 '+p('changeTech').replace('처리 ','')],ledger,['tool','변경공사','탱크를 바꾸면 탱크검사','gw'],['ok','완공검사','사용 전, '+p('complete')]]],['품명·수량·배수만',[['doc','변경신고 접수','변경 예정일 '+day(0)+' 전까지'],['find','검토','시설도 바뀌면 변경허가'],site(),sign('신고 수리'),['ok','확인증 정정·교부',p('quantity')]]]]},
  {id:'usepart',g:'허가·검사',t:'변경공사 중 가사용',note:'<div class="wf-ways"><p>신청 방법은 둘 중 하나</p><div><section><b>변경허가와 같이</b><strong>변경허가 신청서</strong><small>서식 16 (이송취급소는 17)</small></section><section><b>따로</b><strong>가사용승인신청서</strong><small>서식 27</small></section></div><p>둘 다 <strong>화재예방 조치 서류</strong> 첨부</p></div>',n:[['doc','신청 접수','화재예방 조치 서류 확인'],['find','심사','화재예방 조치'],site('공사구역과 분리'),sign('승인 여부'),['ok','승인 통보',p('usepart')],ledger]},
  {id:'temporary',g:'허가·검사',t:'임시저장·취급 승인',r:'L:제5조제2항;'+(rev?'N:제10조':'O:제11조'),n:[['doc','신청 접수','위치도·배치도'],['find','기준 검토','장소·저장시설 기준'],site('공지·경계표시·소화기'),sign('승인 여부'),['ok','승인 통보',p('temporary')],['man','사용','안전관리책임자 지정','gw'],['end','종료 확인',val('temp',D)+'일 이내']]},
  {id:'inspection',g:'점검·신고',t:'현장점검·소방검사',n:[sign('검사계획'),['find','사전 확인','변경·선임·위반 이력'],['cone','현장 검사','소방검사서로 점검'],['doc','검사서 교부','위반이 있으면 현장에서'],sign('검사 결과·조치계획'),['warn','조치','위반은 처분, 우려는 행정지도']]},
  // 전부개정 조례(2027. 2. 17.)는 시정보완 명령 없이 바로 과태료
  rev?{id:'minor',g:'점검·신고',t:'소량위험물 점검',r:'L:제4조;N:제3조·제11조·제14조',n:[['calc','배수 확인','지정수량 미만'],site('공지·표지·소화기'),sign('점검 결과·조치계획'),['doc','보완 요구','기준에 맞게 고치도록'],['send','처분 요청','기준 위반 과태료, 사법담당자에게'],['find','이행 확인','고친 내용 확인']]}
  :{id:'minor',g:'점검·신고',t:'소량위험물 점검',r:'L:제4조;O:제3조·제14조·제15조;A:제21·22조',n:[['calc','배수 확인','지정수량 미만'],site('공지·표지·소화기'),sign('점검 결과·조치계획'),preU,hear,sign('명령 내용·이행기한'),['doc','시정보완 명령','조례 기준 위반'],['find','이행 확인','고친 내용 확인'],['send','처분 요청','미이행 과태료, 사법담당자에게']]},
  {id:'periodic',g:'점검·신고',t:'정기점검 결과',n:[['cal','점검 실시','연 1회 이상','gw'],['doc','결과 접수','점검일부터 '+day(6)+' 이내'],['find','내용 확인','부적합·수리 여부'],site('부적합이 남아 있을 때'),sign('확인 결과·조치계획'),['warn','조치','위반이 있으면 처분']]},
  {id:'brigade',g:'점검·신고',t:'자체소방대',n:[['calc','대상 확인','제4류 '+val('brigade',D).toLocaleString('ko-KR')+'배 이상 등'],site('위험물관리법 시행령 별표 8 차량·인원'),sign('확인 결과·조치계획'),['send','처분 요청','미설치 벌칙, 사법담당자에게']]},
  {id:'manager',g:'점검·신고',t:'안전관리자 선임·해임',n:[['swap','해임·퇴직',day(4)+' 계산 시작','gw'],['man','대리자 지정','바로 선임 못 할 때','gw'],['ok','다시 선임',day(4)+' 이내','gw'],['doc','선임신고 접수','선임일부터 '+day(5)+' 이내'],['find','자격·중복 확인','민원정보시스템'],sign('받는 관서만'),['end','대장 정리','즉시 처리']]},
  {id:'education',g:'점검·신고',t:'안전교육',r:T('education').ref+';A:제21·22조',n:[['man','대상 확인','안전관리자·운반자 등'],['find','이수 확인','교육 주기'],sign('미이수자 조치계획'),pre,hear,sign('제한 결정'),['stop','업무 제한 통지','교육받을 때까지']]},
  {id:'prevention',g:'점검·신고',t:'예방규정',n:[['doc','제출 접수','사용 시작 전, 변경 시'],['find','내용 검토','위험물관리법 시행규칙 제63조 사항'],site(),sign('수리·반려'),['ok','수리 통보',p('prevention')]]},
  {id:'succession',g:'점검·신고',t:'지위승계',n:[['doc','승계신고 접수','승계일부터 '+day(1)+' 이내'],['find','사실관계 확인','승계 증명서류'],sign('신고 수리'),['ok','확인증 정정·교부','즉시 처리']]},
  {id:'pause',g:'점검·신고',t:'사용 중지와 재개',q:'어떤 신고인가요?',b:[['사용 중지',[['doc','중지신고 접수','예정일 '+day(3)+' 전까지'],site('제거·출입금지·게시'),sign('신고 수리'),['ok','수리 통보',p('pause')]]],['사용 재개',[['doc','재개신고 접수','예정일 '+day(3)+' 전까지'],site('사용할 상태인지'),sign('신고 수리'),['ok','수리 통보',p('resume')]]]]},
  {id:'closure',g:'점검·신고',t:'용도폐지',n:[['doc','폐지신고 접수','폐지일부터 '+day(2)+' 이내'],site('위험물 제거·철거'),['warn','안전조치 명령','부적합할 때'],sign('신고 수리'),['ok','수리 통보',p('closure')]]}];
}
const WORK_WHO={'':'우리 부서',in:'우리 부서 결재',sb:'사법담당자',sbin:'사법담당자 결재',gw:'관계인'};
const wfNode=([i,t,s,w=''],k)=>'<li class="wf-node'+(w?' '+w:'')+'"><svg viewBox="0 0 52 52" aria-hidden="true">'+WORK_ICON[i]+'</svg>'+(k===undefined?'':'<i aria-hidden="true">'+(k+1)+'</i>')+'<b>'+esc(t)+'</b><small>'+esc(s).replace(/·/g,'\u2060·').replace(/\n/g,'<br>')+'</small>'+(w?'<span class="sr-only">'+WORK_WHO[w]+'</span>':'')+'</li>';
function wfBody(x){
 return (x.note||'')+(x.b?'<p class="wf-q">'+esc(x.q)+'</p><div class="wf-br b'+x.b.length+(x.list?' list':'')+'">'+x.b.map(([h,a])=>'<section><h4>'+esc(h)+'</h4><ol>'+a.map(n=>wfNode(n)).join('')+'</ol></section>').join('')+'</div>':'<ol class="wf-map">'+x.n.map(wfNode).join('')+'</ol>')+(x.foot||'')+'<div class="refs">'+refs(x.r||T(x.id).ref)+'</div>';
}
/* ===== 업무별 흐름도 화면: 업무 검토와 같은 묶음으로 찾고, 업무마다 요약과 순서를 보여 준다 ===== */
const WC_ICON={'허가·검사':'doc','신고·승계':'swap','임시저장·소량위험물':'cal','안전관리':'man','검사·처분':'warn'};
// 업무 검토의 업무 → [흐름도, 갈래]
const WC_MAP={quantity:['change',1],resume:['pause',1]},WC_ENF=['order','stop','surcharge','fine','crime'];
const wcAll=()=>[...workFlows('work'),...workFlows('enforce')],wcGet=id=>wcAll().find(x=>x.id===(WC_MAP[id]?.[0]||id));
const wcGroup=id=>TASKS.find(t=>t.id===id)?.group||'검사·처분';
const WC_FOR={all:'처분 종류를 비교하고 처분별 순서 보기',order:'기준에 맞게 고치도록 명령',fine:'신고 지연, 저장·취급 기준 위반 등',stop:'허가 없이 변경, 완공검사 전 사용 등',surcharge:'사용정지 대신 부과',crime:'징역·벌금에 해당하는 위반'};
const wcSteps0=id=>{const x=wcGet(id);return x.b?x.b[WC_MAP[id]?.[1]||0][1]:x.n};
const wcDue=id=>{const n=wcSteps0(id).find(n=>/^처리|즉시/.test(n[2]));return n?n[2].split(',')[0]:''};
const wcRow=id=>{const t=TASKS.find(t=>t.id===id),d=id==='all'||WC_ENF.includes(id)?'':wcDue(id);return '<button type="button" class="wc-row'+(state.guide.last===id||id==='all'&&WC_ENF.includes(state.guide.last)?' last':'')+'" data-wc="'+id+'"><span><b>'+esc(t?t.name:id==='all'?'처분 종류 한눈에 보기':wcGet(id).t)+'</b><small>'+esc(t?t.desc:WC_FOR[id])+'</small></span>'+(d?'<em>'+esc(d)+'</em>':'')+'<i aria-hidden="true">›</i></button>'};
function situList(){
 const G=[...new Set(TASKS.map(t=>t.group))];
 return '<div class="wc-situ">'+G.map(g=>{const ids=TASKS.filter(t=>t.group===g&&t.id!=='enforce').map(t=>t.id),enf=g==='검사·처분',all=enf?[...ids,'all']:ids;
  return '<details class="guide-row flow-stage wc-s" data-situ="'+g+'"'+(state.guide.situ===g?' open':'')+'><summary><svg viewBox="0 0 52 52" aria-hidden="true">'+WORK_ICON[WC_ICON[g]]+'</svg><span><b>'+g+'</b><small>'+(enf?'현장점검, 행정처분, 과태료, 벌칙':ids.map(i=>TASKS.find(t=>t.id===i).name.replace(/ \(.*| 선임·해임|위험물(?=안전)|·정기검사| 변경신고|변경공사 중 /g,'')).join(', '))+'</small></span></summary><div class="wc-rows">'+
  all.map(wcRow).join('')+'</div></details>'}).join('')+'</div>';
}
function wcFacts(x,a,id){
 const warn=WC_ENF.includes(x.id),cone=x.id==='inspection',f=[],obj=a.find(n=>/^이의제기/.test(n[1])),form=FORMS.flatMap(g=>g[1]===x.id?g[2]:[]).find(v=>v[1].startsWith('서식')&&v[3]),proc=a.find(n=>/^처리|즉시/.test(n[2])),lim=!warn&&a.find(n=>/접수/.test(n[1])&&/(이내|전까지)/.test(n[2])),site=a.find(n=>/^현장 (확인|검사)/.test(n[1])),pre=a.find(n=>n[1]==='사전통지'),sign=a.filter(n=>n[3]==='in').length;
 if(proc)f.push(['처리기한',proc[2].replace('처리 ','').replace(/, 기술검토서 (\S+)$/,' (기술검토서 있으면 $1)'),1]);if(lim)f.push(['신고기한',lim[2],1]);if(pre)f.push(['의견제출 기간',pre[2].replace(/^의견(제출)? /,''),1]);
 if(a.some(n=>/^청문 요청/.test(n[1])))f.push(['청문 요청','청문 20일 전까지',1],['당사자 통지','청문 10일 전까지',1],['요청하는 곳','경기도 법무담당관']);if(obj)f.push(['이의제기 기한',obj[2],1]);if(id==='quantity')f.push(['받을 서류','변경신고서 (서식 19)']);else if(form)f.push([cone?'쓸 서식':'받을 서류',form[2]+' ('+form[1]+')']);if(site)f.push([site[1],site[2]]);if(a.some(n=>/^sb/.test(n[3]||'')))f.push(['담당','우리 부서 → 사법담당자']);f.push(['우리 부서 결재',a.some(n=>n[2]==='받는 관서만')?'받는 관서만':sign?sign+'번':'없음']);
 return '<dl class="wc-facts">'+f.map(([t,d,hot])=>'<div'+(hot?' class="hot"':/서류|서식/.test(t)?' class="wide"':'')+'><dt>'+t+'</dt><dd>'+esc(d)+'</dd></div>').join('')+'</dl>';
}
function workCard(id){
 const x=wcGet(id),g=wcGroup(id),task=TASKS.find(t=>t.id===id),enf=g==='검사·처분'&&id!=='inspection',base=WC_MAP[id]?.[0]||id,k=x.b?Math.min(state.guide.br||0,x.b.length-1):0;
 const back='<button type="button" class="wc-back" data-wc-back>‹ '+(WC_ENF.includes(id)?'처분 종류 한눈에 보기':g)+'</button><div class="wc-head"><h1>'+esc(task?task.name:id==='all'?'처분 종류 한눈에 보기':x.t)+'</h1><p>'+esc(task?task.desc:WC_FOR[id])+'</p></div>',start=button(enf?'처분 검토 시작':'검토 시작','new-case','primary','data-id="'+(enf?'enforce':id)+'"'),ref='<section class="card wc-ref"><h2>근거</h2>'+(x.foot||'')+'<div class="refs">'+refs(x.r||T(base).ref)+'</div></section>';
 if(id==='all')return back+'<section class="card">'+wcLegend(x.b.flatMap(b=>b[1]))+'<div class="wf">'+wfBody({...x,r:x.r}).replace(/<div class="refs">.*$/,'')+'</div><div class="wc-go">'+start+'</div></section><section class="card wc-ref"><h2>처분별 순서 보기</h2><div class="wc-rows">'+WC_ENF.map(wcRow).join('')+'</div></section>'+ref+enforceReference();
 const a=x.b?x.b[k][1]:x.n,form={fine:'과태료',surcharge:'과징금',stop:'행정처분',pause:'중지',resume:'재개',manager:'안전관리자 선임',periodic:'정기점검',usepart:'가사용',quantity:'변경신고',temporary:'임시저장'}[id]||x.t.split('·')[0],swap=id==='stop'||base==='change'||base==='pause';
 return back+(swap?'<div class="wc-br">'+x.b.map((b,i)=>'<button type="button" class="btn'+(i===k?' on':'')+'" data-wc-br="'+i+'">'+esc({change:['위치·구조·설비 변경','품명·수량·배수 변경'],pause:['사용 중지','사용 재개'],stop:['사용정지','허가취소 (청문)']}[base][i])+'</button>').join('')+'</div>':'')+
 '<div class="wc-grid"><section class="card wc-sum"><h2>한눈에 보기</h2>'+wcFacts(x,a,id)+(x.note||'')+'<div class="wc-go">'+start+(['temporary','minor','order','crime'].includes(id)?'':'<button type="button" class="btn" data-wc-form="'+esc(form)+'">'+(enf?'기준표 받기':'서식 받기')+'</button>')+'</div></section>'+
 '<section class="card"><h2>할 일 순서</h2>'+wcLegend(a)+'<div class="wf"><ol class="wf-map">'+a.map(wfNode).join('')+'</ol></div>'+'</section></div>'+ref;
}
const wcLegend=a=>'<div class="wf-legend wc-leg">'+Object.entries(WORK_WHO).filter(([k])=>a.some(n=>(n[3]||'')===k)).map(([k,t])=>'<span><i class="'+k+'"></i>'+t+'</span>').join('')+'</div>';
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-wc],[data-wc-back],[data-wc-tab],[data-wc-br],[data-wc-form]');if(!b)return;const g=state.guide,d=b.dataset;
 if(d.wc){g.situ=wcGroup(d.wc);g.work=g.last=d.wc;g.br=WC_MAP[d.wc]?.[1]||0}
 else if('wcBack' in d){const up=WC_ENF.includes(g.work)?'all':'';if((navNow()?.prev||'').replace(/^guide\|?/,'~')==='~'+up){history.back();return}g.work=up;render();$('.wc-row.last')?.scrollIntoView({block:'center'});return}
 else if(d.wcBr){g.br=Number(d.wcBr);g.work={change:['change','quantity'],quantity:['change','quantity'],pause:['pause','resume'],resume:['pause','resume']}[g.work]?.[g.br]||g.work;render();return}
 else if(d.wcForm){g.q=d.wcForm;go('forms');return}else{g.work='';g.tab=d.wcTab==='std'?'std':'duty';g.flow=d.wcTab==='fac'?'fac':'work';render();return}
 render();scrollTo({top:0,behavior:'instant'})});

/* 시설별 흐름도. 업무와 조건은 dutyGuide()의 값을 그대로 쓰고 단계로만 나눈다. */
const FLOW_ICON={
 plan:'<path d="M15 9h15l8 8v24H15z"/><path d="M30 9v8h8M20 24h13M20 30h13M20 36h8"/>',
 tank:'<ellipse cx="26" cy="14" rx="13" ry="5"/><path d="M13 14v22c0 3 6 5 13 5s13-2 13-5V14M13 25c0 3 6 5 13 5s13-2 13-5"/>',
 done:'<path d="M26 8l14 5v11c0 9-6 15-14 19-8-4-14-10-14-19V13z"/><path d="M19 25l5 5 9-10"/>',
 use:'<rect x="11" y="12" width="30" height="29" rx="3"/><path d="M11 20h30M18 8v7M34 8v7M19 31l5 5 9-9"/>',
 change:'<path d="M39 20a14 14 0 0 0-25-3M13 32a14 14 0 0 0 25 3"/><path d="M14 9v9h9M38 43v-9h-9"/>'};
const flowProc=(id,D)=>processLabel(PROCESS.find(p=>p.id===id),D).replace('유기 · ','처리 ').replace('즉시 (3근무시간)','즉시 처리');
const flowDays=t=>t.replace(/처리 (?=\d)/g,'처리기간 ');
const flowDue=i=>filingText(i,TODAY());
// 단계: [그림, 짧은 이름, 제목, 언제, 이 단계에 들어가는 업무 이름(정규식)]. 시설에 해당하는 업무가 없는 단계는 빼고 번호를 다시 매긴다.
const FLOW=[
 ['plan','허가','설치허가','공사 시작 전',/기술검토|한도/],
 ['tank','탱크검사','탱크안전성능검사','공사 중, 완공검사 전',/^탱크안전성능검사/],
 ['done','완공검사','완공검사와 사용 전 준비','공사를 마친 뒤, 사용 전',/^$/],
 ['use','사용 중','사용 중 점검과 관리','사용하는 동안',/정기|평가|운송자|자체소방대/],
 ['change','변경·폐지','변경, 승계, 폐지','바뀌는 일이 생길 때',/^$/]];
const FLOW_READY=/안전관리자|^예방규정 작성/; // 완공검사 뒤 사용 시작 전까지 갖출 것
// 완공검사 신청시기(규칙 제20조): 지하탱크는 묻기 전, 이송취급소의 묻는 배관은 묻기 전
const flowDone=fac=>fac==='5'?'탱크를 묻기 전에 신청':fac==='12'?'배관 공사를 마친 뒤, 묻는 배관은 묻기 전':['','1','10','13'].includes(fac)?'공사를 마친 뒤, 지하탱크는 묻기 전':'공사를 마친 뒤, 사용 전';
const FLOW_EQUIP=/설비|간막이/;
// 처음 맡은 사람을 위한 한 줄 설명: [업무 이름, 설명]
const FLOW_WHAT=[
 [/기술검토$/,'허가 신청 전에 기술원이 구조·설비가 기준에 맞는지 먼저 검토'],
 [/충수·수압/,'탱크에 물을 채우거나 압력을 가해 새거나 변형되는지 검사'],
 [/기초·지반/,'탱크를 받치는 땅과 용접한 부분을 검사'],
 [/암반탱크\)/,'암반 안에 만든 탱크 공간을 검사'],
 [/^예방규정 작성/,'화재 예방과 비상조치 방법을 관계인이 정해 소방서에 제출하는 규정'],
 [/^예방규정 이행/,'정해 둔 예방규정을 잘 지키는지 소방청장이 평가'],
 [/^정기점검/,'관계인이 시설이 기준에 맞는지 스스로 점검'],
 [/^정기검사/,'정기검사는 소방서에서 받고, 구조안전점검은 관계인이 실시'],
 [/^자체소방대/,'사업소가 직접 두는 화학소방자동차와 소방대원'],
 [/^위험물안전관리자/,'시설의 위험물 안전을 맡을 자격자를 정하고 교육을 받게 함'],
 [/^위험물운송자/,'위험물을 탱크로 옮기는 사람의 자격과 지킬 기준'],
 [/^경보설비/,'불이 난 것을 알리는 설비. 비상벨, 확성장치, 비상방송, 자동화재탐지설비 등'],
 [/^자동화재탐지설비, /,'불을 자동으로 감지해 알리고(탐지), 소방서에 자동으로 신고하는(속보) 설비'],
 [/^자동화재탐지설비$/,'불을 자동으로 감지해 알리는 설비. 면적 등으로도 대상이 되니 "설치기준"도 확인'],
 [/난이도 Ⅱ/,'대형·소형 수동식소화기. 면적 등으로도 대상이 되니 "설치기준"도 확인'],
 [/난이도 Ⅰ/,'불 끄기 가장 어려운 시설에 두는 소화전, 스프링클러 등. 면적·높이로도 대상이 되니 "설치기준"도 확인'],
 [/^피뢰설비/,'벼락 피해를 막는 피뢰침'],
 [/간막이 둑/,'방유제 안을 탱크별로 나누는 낮은 둑'],
 [/한도$/,'법에서 정한 최대 크기나 양']];
const flowWhat=n=>(FLOW_WHAT.find(([re])=>re.test(n))||[])[1]||'';
// "10배 이상" 같은 짧은 조건을 풀어 쓴다. 값은 dutyGuide()에서 온 그대로다.
function easyCond(t){
 let m;
 if(t==='전부 해당')return '위험물의 양과 관계없이 모두 해당';
 if(t==='지정수량 이상')return '지정수량 이상을 저장·취급하면 해당';
 if(m=t.match(/^탱크 용량 ([\d,]+L) 이상(?: \((.+)\))?$/))return (/류/.test(m[2]||'')?m[2]+'를 담는 ':'')+'탱크 1기가 '+m[1]+' 이상이면 해당'+(/특정/.test(m[2]||'')?' ('+m[2]+')':'');
 if(m=t.match(/^([\d,]+)배 이상(?:\((.+)\))?$/)){const q='지정수량의 '+m[1]+'배 이상',p=m[2];
  return !p?q+'이면 해당':p==='옥내 취급'?'옥내에서 '+q+' 취급하면 해당':p==='사업소 제4류 합계'?'사업소 전체의 제4류 위험물이 '+q+'이면 해당':p==='제4류'?'제4류 위험물이 '+q+'이면 해당':p==='예방규정 대상 중'?'예방규정 대상 중 '+q+'이면 해당':p+'가 '+q+'이면 해당'}
 if(/있으면$/.test(t))return t+' 해당';
 return t.replace(/(\d[\d,]*배)/g,'지정수량의 $1');
}
// 시설을 고르면 여러 시설 별표가 묶인 근거에서 그 시설 별표만 남긴다. 자기 별표가 없으면(일반취급소의 제조소 준용 등) 제조소 별표를 쓴다.
function flowRefs(r,fac){
 const fa=x=>Number((x.match(/^(?:R:)?별표 (\d+)$/)||[])[1]),a=r.split(';').flatMap(s=>{const [k,v]=s.split(':');return v.split('·').map(x=>k+':'+x)}),own=x=>{const n=fa(x);return n>=4&&n<=16};
 if(!fac||a.filter(own).length<2)return r;const n=f(fac).annex,keep=a.some(x=>fa(x)===n)?n:4;return a.filter(x=>!own(x)||fa(x)===keep).join(';');
}
// 표에 넣을 짧은 조건. 시설 이름이 왼쪽에 있으므로 '해당'을 되풀이하지 않는다.
const shortCond=t=>easyCond(t).replace('위험물의 양과 관계없이 모두 해당','양에 관계없이 모두').replace(/이면 해당/,'').replace(/ 취급하면 해당$/,' 취급할 때').replace(/저장·취급하면 해당$/,'저장·취급할 때').replace(/있으면 해당$/,'있을 때');
// 시설마다 둘 수 있는 양(규칙 별표 7·9·10·13·14). 한 줄로 이어 쓰면 읽기 어려워 나눠 적는다.
const FLOW_LIMIT={'4':['1층 이하: 지정수량의 40배까지','2층 이상: 지정수량의 10배까지','제4류 위험물은 1층 이하 2만 L, 2층 이상 5천 L를 넘을 수 없음 (제4석유류·동식물유류는 제외)','탱크가 여러 개면 합친 양'],'6':['탱크 1기에 600L까지','한 곳에 탱크 3기까지'],'7':['알킬알루미늄등을 싣는 탱크만 1,900L 미만'],'10':['주유용 탱크: 1기에 5만 L까지 (고속국도는 6만 L)','보일러용 탱크: 1만 L까지','폐유·윤활유 탱크: 합쳐서 2,000L까지'],'11':['제1종: 지정수량의 20배까지','제2종: 지정수량의 40배까지']};
const flowName=n=>n==='용량·수량 한도'?'시설마다 둘 수 있는 양':n;
const fdBox=(h,rows)=>'<div class="fd-box"><p class="fd-h"><span>'+h[0]+'</span><span>'+h[1]+'</span></p>'+rows.map(([a,b])=>'<div class="fd-r"><b>'+a+'</b><span>'+b+'</span></div>').join('')+'</div>';
const fdOne=(h,t)=>'<p class="fd-one"><b>'+h+'</b>'+t+'</p>';
function flowRow(x,fac,D){
 const hold=guideHold(x.r,D);let cond;
 const lim=x.n==='용량·수량 한도',limit=i=>FLOW_LIMIT[i].map(t=>'<i class="fd-ln">'+esc(t)+'</i>').join('');
 if(fac)cond=fdOne(lim?'둘 수 있는 양':'해당하는 경우',lim?limit(fac):esc(shortCond(x.f[fac][1])));
 else if(lim)cond=fdBox(['시설마다 둘 수 있는 양',''],ALL_FAC.filter(i=>x.f[i]).map(i=>[esc(f(i).name),limit(i)])).replace('fd-box','fd-box wide');
 else{const g=new Map();for(const i of ALL_FAC)if(x.f[i]){const [o,t]=x.f[i];if(!g.has(t))g.set(t,{o,f:[]});g.get(t).f.push(f(i).name)}
  const out=ALL_FAC.filter(i=>!x.f[i]).map(i=>f(i).name).join(', ');cond=fdBox(['해당하는 시설','해당하는 경우'],[...g].sort((a,b)=>a[1].o-b[1].o).map(([t,v])=>[v.f.length>9?(g.size>1?'나머지 시설 모두':'모든 시설')+(out?'<small>'+esc(out)+' 제외</small>':''):v.f.map(esc).join('<br>'),esc(shortCond(t))]))}
 const due=x.n.startsWith('위험물안전관리자')?'위험물을 취급하기 전에 선임 · 신고는 '+flowDue(5):x.n.startsWith('예방규정 작성')?'제출: 사용 시작 전 · '+flowProc('prevention',D):x.n==='정기점검, 결과 제출'?'결과 제출: '+flowDue(6):'';
 const w=flowWhat(x.n);return '<li class="fd"><h5>'+esc(flowName(x.n))+hold+'</h5>'+(w?'<p class="fd-what">'+esc(w)+'</p>':'')+cond+(due?fdOne('기한',esc(flowDays(due))):'')+'<div class="refs">'+refs(flowRefs(x.r,fac))+'</div></li>';
}
function flowView(fac){
 const D=TODAY(),all=dutyGuide(D).filter(x=>!fac||x.f[fac]),pipe=fac==='12',by=re=>all.filter(x=>re.test(x.n)),tech=all.some(x=>x.n.endsWith('기술검토')),days=(a,b)=>flowProc(a,D)+(tech?'. 기술원 기술검토서를 붙이면 '+flowProc(b,D).replace('처리 ',''):''),line=(n,w,t,r,c='')=>'<li class="fd"><h5>'+esc(n)+'</h5>'+(w?'<p class="fd-what">'+esc(w)+'</p>':'')+(c?fdOne('해당하는 경우',c):'')+fdOne(n==='시설 유지·관리'?'할 일':'기한',esc(flowDays(t)))+'<div class="refs">'+refs(r)+'</div></li>';
 const extra={
  plan:line('설치허가 신청','시설을 짓기 전에 위치·구조·설비가 기준에 맞는지 허가받음',pipe?flowProc('installTransfer',D):days('installNormal','installTech'),'L:제6조제1항','지정수량 이상을 저장·취급할 때'),
  done:line('완공검사 신청','허가받은 대로 만들었는지 검사. 합격해야 사용 가능',flowProc('complete',D),'L:제9조제1항;R:제20조'),
  use:line('시설 유지·관리','','위치·구조·설비를 기술기준에 맞게 유지','L:제14조제1항','양에 관계없이 모두'),
  change:line('위치·구조·설비 변경허가','시설 자체를 바꿀 때(규칙 별표 1의2에 해당하는 변경)','공사 전 · '+(pipe?flowProc('changeTransfer',D):days('changeNormal','changeTech'))+'. 공사 뒤 완공검사','L:제6조제1항·제9조제1항;R:별표 1의2')+
  line('품명·수량·배수 변경신고','시설은 그대로 두고 위험물의 종류나 양만 바꿀 때',flowDue(0),'L:제6조제2항')+line('지위승계 신고','양도·상속·합병 등으로 주인이 바뀔 때',flowDue(1),'L:제10조제3항')+line('사용 중지·재개 신고','3개월 이상 쓰지 않거나, 멈춘 시설을 다시 쓸 때',flowDue(3),'L:제11조의2제2항')+line('용도폐지 신고','시설을 더 이상 위험물시설로 쓰지 않을 때',flowDue(2),'L:제11조')};
 const sub={plan:['설계에 넣을 설비',by(FLOW_EQUIP)],done:['사용을 시작하기 전에 갖출 것',by(FLOW_READY).sort((a,b)=>b.n.startsWith('위험물안전')-a.n.startsWith('위험물안전'))]};
 const st=FLOW.map(s=>({s,html:(extra[s[0]]||'')+by(s[4]).filter(x=>!FLOW_EQUIP.test(x.n)).map(x=>flowRow(x,fac,D)).join(''),sub:sub[s[0]]||['',[]]})).filter(x=>x.html);
 const map='<nav class="flow-map n'+st.length+'" aria-label="업무 순서 그림">'+st.map(({s},i)=>'<button type="button" class="flow-node" data-flow="'+i+'"><svg viewBox="0 0 52 52" aria-hidden="true">'+FLOW_ICON[s[0]]+'</svg><i>'+(i+1)+'</i><span>'+esc(s[1])+'</span></button>').join('')+'</nav>';
 const ex=fac==='13'?'예방규정은 보일러 등 소비, 옮겨 담기·차량탱크 주입으로 제4류(특수인화물 제외)만 '+val('prevent.exMax',D)+'배 이하(제1석유류·알코올류 '+val('prevent.exLimited',D)+'배 이하) 취급하면 제외. 자체소방대는 보일러 소비 등 일부 제외':'';
 return '<section class="card flow-top"><h2>'+esc(fac?f(fac).name+' 흐름도':'모든 시설 흐름도')+'</h2>'+map+'<p class="muted">그림이나 아래 목록을 누르면 그 단계의 업무가 펼쳐집니다.</p>'+(st.some(x=>/지정수량의/.test(x.html+x.sub[1].map(y=>flowRow(y,fac,D)).join('')))?'<p class="flow-tip"><b>"지정수량의 10배"란?</b> 저장·취급하는 양이 지정수량의 10배라는 뜻. 예: 등유는 지정수량이 1,000L이므로 10,000L가 10배</p>':'')+'</section>'+
 st.map(({s,html,sub:[name,more]},i)=>'<details class="guide-row flow-stage" id="flow'+i+'"><summary><i>'+(i+1)+'</i><span><b>'+esc(s[2])+'</b><small>'+esc(s[0]==='done'?flowDone(fac):s[3])+' · 업무 '+((html.match(/<li class="fd">/g)||[]).length+more.length)+'개</small></span></summary><ul>'+html+'</ul>'+
 (more.length?'<h4>'+esc(name)+'</h4><ul>'+more.map(x=>flowRow(x,fac,D)).join('')+'</ul>':'')+
 (s[0]==='done'&&MANAGER_EASY[fac]?'<h4>기능사·교육이수자·소방경력자도 안전관리자 가능</h4><p>'+esc(easyCond(MANAGER_EASY[fac]).replace(/제4류만/g,'제4류 위험물만'))+(/배/.test(MANAGER_EASY[fac])?'인 경우':'')+'</p>':'')+(s[0]==='done'&&ex?'<h4>예외</h4><p>'+esc(easyCond(ex))+'</p>':'')+'</details>').join('')+
 refRow(fac?'R:별표 '+f(fac).annex+'·별표 17;E:제15~18조·별표 6':'E:제6조·제8조·제15~18조;R:별표 17');
}
const GLIDE_MS=1000; // 접이식 목록을 열 때 이동 시간
let glideEnd=0;
// 접이식 목록 d를 열고 그 제목을 화면 위로 옮긴다. 흐름도는 연 것만 남기고 나머지를 접는다.
// 위쪽 목록이 접히면 화면이 밀리므로, 누른 것(at)이 보이던 자리를 그대로 지킨 뒤 거기서 출발한다.
function openAndGlide(d,at){
 const e=document.documentElement,b=document.body,y=at.getBoundingClientRect().top,docTop=x=>x.getBoundingClientRect().top+scrollY;
 clearTimeout(glideEnd);b.style.minHeight='';e.style.overflowAnchor=b.style.overflowAnchor='none';
 if(d.classList.contains('flow-stage'))document.querySelectorAll('.flow-stage').forEach(x=>{if(x!==d)x.open=false});
 // 설명서의 가지는 같은 메뉴 안에서 하나만 편다.
 if(d.classList.contains('man-sub'))for(const x of d.parentElement.children)if(x!==d)x.open=false;
 d.open=true;
 const max=Math.max(0,e.scrollHeight-innerHeight),from=Math.max(0,docTop(at)-y),r=d.getBoundingClientRect(),top=docTop(d)-from;
 // 접힌 만큼 문서가 짧아져 제자리를 지킬 수 없으면 이동하는 동안만 아래를 늘려 둔다.
 if(from>max)b.style.minHeight=from+innerHeight+'px';
 scrollTo({top:from,behavior:'instant'});
 // 입력·결과 안의 작은 접이식은 펼친 내용이 이미 다 보이면 움직이지 않는다.
 const stay=from<=max&&!d.matches('.flow-stage,.man-sub,.guide-part,.form-group,.technical-panel,.reference-details')&&top>=90&&top+r.height<=innerHeight;
 const off=180; // 고정된 위쪽 띠 아래로
 if(!stay){const to=Math.max(0,Math.min(max,docTop(d)-off));glideTo(d,docTop(d)-to,GLIDE_MS)}
 glideEnd=setTimeout(()=>{b.style.minHeight='';e.style.overflowAnchor=b.style.overflowAnchor=''},GLIDE_MS+150);
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-flow]'),s=e.target.closest('summary'),d=b?$('#flow'+b.dataset.flow):s?.parentElement;
 if(!d||!b&&(d.open||e.target.closest('a,button')))return;
 e.preventDefault();openAndGlide(d,b||s);
});

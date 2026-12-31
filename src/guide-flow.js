/* 실무 편람 ① 시설별 업무흐름도. 업무와 조건은 dutyGuide()의 값을 그대로 쓰고 단계로만 나눈다. */
const FLOW_ICON={
 plan:'<path d="M15 9h15l8 8v24H15z"/><path d="M30 9v8h8M20 24h13M20 30h13M20 36h8"/>',
 tank:'<ellipse cx="26" cy="14" rx="13" ry="5"/><path d="M13 14v22c0 3 6 5 13 5s13-2 13-5V14M13 25c0 3 6 5 13 5s13-2 13-5"/>',
 done:'<path d="M26 8l14 5v11c0 9-6 15-14 19-8-4-14-10-14-19V13z"/><path d="M19 25l5 5 9-10"/>',
 use:'<rect x="11" y="12" width="30" height="29" rx="3"/><path d="M11 20h30M18 8v7M34 8v7M19 31l5 5 9-9"/>',
 change:'<path d="M39 20a14 14 0 0 0-25-3M13 32a14 14 0 0 0 25 3"/><path d="M14 9v9h9M38 43v-9h-9"/>'};
const flowProc=(id,D)=>processLabel(PROCESS.find(p=>p.id===id),D).replace('유기 · ','처리 ').replace('즉시 (3근무시간)','즉시 처리');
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
// 시설을 고르면 여러 시설 별표가 묶인 근거에서 그 시설 별표만 남긴다. 자기 별표가 없으면(일반취급소의 제조소 준용 등) 제조소 별표를 쓴다.
function flowRefs(r,fac){
 const fa=x=>Number((x.match(/^(?:R:)?별표 (\d+)$/)||[])[1]),a=r.split(';').flatMap(s=>{const [k,v]=s.split(':');return v.split('·').map(x=>k+':'+x)}),own=x=>{const n=fa(x);return n>=4&&n<=16};
 if(!fac||a.filter(own).length<2)return r;const n=f(fac).annex,keep=a.some(x=>fa(x)===n)?n:4;return a.filter(x=>!own(x)||fa(x)===keep).join(';');
}
function flowRow(x,fac,D){
 const hold=guideHold(x.r,D);let cond;
 if(fac)cond='<span class="flow-cond">'+esc(x.f[fac][1])+'</span>';
 else{const g=new Map();for(const i of ALL_FAC)if(x.f[i]){const [o,t]=x.f[i];if(!g.has(t))g.set(t,{o,f:[]});g.get(t).f.push(f(i).name)}
  cond='<dl>'+[...g].sort((a,b)=>a[1].o-b[1].o).map(([t,v])=>'<div><dt>'+esc(t)+'</dt><dd>'+esc(v.f.length>=12?'모든 시설'+(v.f.length<13?'('+ALL_FAC.filter(i=>!x.f[i]).map(i=>f(i).name).join(', ')+' 제외)':''):v.f.join(', '))+'</dd></div>').join('')+'</dl>'}
 const due=x.n.startsWith('위험물안전관리자')?'위험물을 취급하기 전에 선임 · 신고는 '+flowDue(5):x.n.startsWith('예방규정 작성')?'제출: 사용 시작 전 · '+flowProc('prevention',D):x.n==='정기점검, 결과 제출'?'결과 제출: '+flowDue(6):'';
 return '<li><b>'+esc(x.n)+hold+'</b>'+cond+(due?'<span class="flow-due">'+esc(due)+'</span>':'')+'<div class="refs">'+refs(flowRefs(x.r,fac))+'</div></li>';
}
function flowView(fac){
 const D=TODAY(),all=dutyGuide(D).filter(x=>!fac||x.f[fac]),pipe=fac==='12',by=re=>all.filter(x=>re.test(x.n)),tech=all.some(x=>x.n.endsWith('기술검토')),days=(a,b)=>flowProc(a,D)+(tech?', 기술검토서 첨부 '+flowProc(b,D).replace('처리 ',''):''),line=(n,t,r,c='')=>'<li><b>'+esc(n)+'</b>'+(c?'<span class="flow-cond">'+c+'</span>':'')+'<span class="flow-due">'+esc(t)+'</span><div class="refs">'+refs(r)+'</div></li>';
 const extra={
  plan:line('설치허가 신청',pipe?flowProc('installTransfer',D):days('installNormal','installTech'),'L:제6조제1항','지정수량 이상'),
  done:line('완공검사 신청',flowProc('complete',D),'L:제9조제1항;R:제20조'),
  use:line('시설 유지·관리','위치·구조·설비를 기술기준에 맞게 유지','L:제14조제1항','전부 해당'),
  change:line('위치·구조·설비 변경허가','공사 전 · '+(pipe?flowProc('changeTransfer',D):days('changeNormal','changeTech'))+'. 공사 뒤 완공검사','L:제6조제1항·제9조제1항;R:별표 1의2')+
  line('품명·수량·배수 변경신고',flowDue(0),'L:제6조제2항')+line('지위승계 신고',flowDue(1),'L:제10조제3항')+line('사용 중지·재개 신고',flowDue(3),'L:제11조의2제2항')+line('용도폐지 신고',flowDue(2),'L:제11조')};
 const sub={plan:['설계에 넣을 설비',by(FLOW_EQUIP)],done:['사용을 시작하기 전에 갖출 것',by(FLOW_READY).sort((a,b)=>b.n.startsWith('위험물안전')-a.n.startsWith('위험물안전'))]};
 const st=FLOW.map(s=>({s,html:(extra[s[0]]||'')+by(s[4]).filter(x=>!FLOW_EQUIP.test(x.n)).map(x=>flowRow(x,fac,D)).join(''),sub:sub[s[0]]||['',[]]})).filter(x=>x.html);
 const map='<nav class="flow-map n'+st.length+'" aria-label="업무 순서 그림">'+st.map(({s},i)=>'<button type="button" class="flow-node" data-flow="'+i+'"><svg viewBox="0 0 52 52" aria-hidden="true">'+FLOW_ICON[s[0]]+'</svg><i>'+(i+1)+'</i><span>'+esc(s[1])+'</span></button>').join('')+'</nav>';
 const ex=fac==='13'?'예방규정은 보일러 등 소비, 옮겨 담기·차량탱크 주입으로 제4류(특수인화물 제외)만 '+val('prevent.exMax',D)+'배 이하(제1석유류·알코올류 '+val('prevent.exLimited',D)+'배 이하) 취급하면 제외. 자체소방대는 보일러 소비 등 일부 제외':'';
 return '<section class="card flow-top"><h2>'+esc(fac?f(fac).name+' 업무흐름도':'전체 시설 업무흐름도')+'</h2>'+map+'<p class="muted">그림을 누르면 그 단계의 업무가 펼쳐집니다.</p></section>'+
 st.map(({s,html,sub:[name,more]},i)=>'<details class="guide-row flow-stage" id="flow'+i+'"><summary><i>'+(i+1)+'</i><span><b>'+esc(s[2])+'</b><small>'+esc(s[0]==='done'?flowDone(fac):s[3])+' · 업무 '+((html.match(/<li>/g)||[]).length+more.length)+'개</small></span></summary><ul>'+html+'</ul>'+
 (more.length?'<h4>'+esc(name)+'</h4><ul>'+more.map(x=>flowRow(x,fac,D)).join('')+'</ul>':'')+
 (s[0]==='done'&&MANAGER_EASY[fac]?'<h4>기능사·교육이수자·소방경력자도 안전관리자 가능</h4><p>'+esc(MANAGER_EASY[fac])+'</p>':'')+(s[0]==='done'&&ex?'<h4>예외</h4><p>'+esc(ex)+'</p>':'')+'</details>').join('')+
 refRow(fac?'R:별표 '+f(fac).annex+'·별표 17;E:제15~18조·별표 6':'E:제6조·제8조·제15~18조;R:별표 17');
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-flow]');const d=b&&$('#flow'+b.dataset.flow);if(!d)return;document.querySelectorAll('.flow-stage').forEach(x=>x.open=x===d);d.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth',block:'start'})});

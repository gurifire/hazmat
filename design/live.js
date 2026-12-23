/* Fixed final release: one Tankfield animation, D01 layout, no comparison UI. */
let colorMode=prefs().appearance==='light'?'light':'dark';
function art(d){return '<div class="motion-art" aria-hidden="true"><canvas data-motion-art="m01" width="310" height="270"></canvas></div>'}
const FIELD_MENU=[
 ['home','◈','홈'],
 ['tasks','＋','새 검토'],['case','✓','진행 건'],['cases','▤','검토함'],
 ['calc','∑','수량·시설 판단'],['tools','◷','기한·수치 산정'],['sources','§','판단 근거']
];
const FIELD_GROUPS=[['개요',FIELD_MENU.slice(0,1)],['검토 절차',FIELD_MENU.slice(1,4)],['판단 지원',FIELD_MENU.slice(4)]];
renderNav=function(){
 const current=state.view==='report'?'case':state.view;
 $('#crumb').textContent=FIELD_MENU.find(x=>x[0]===current)?.[2]||'검토 결과';
 $('#nav').innerHTML=FIELD_GROUPS.map(([label,items])=>'<div class="navgroup"><span class="navgroup-label">'+label+'</span>'+items.map(([k,i,t])=>'<button type="button" class="'+(current===k?'active':'')+'" data-view="'+k+'" '+(current===k?'aria-current="page"':'')+'><span class="navicon" aria-hidden="true">'+i+'</span><span>'+t+(k==='sources'&&newChanges().length?' <b class="navcount" aria-label="새 개정 알림">'+newChanges().length+'</b>':'')+'</span></button>').join('')+'</div>').join('');
}
home=function(){
 const d=TANKFIELD_BASE;
 const tiles=[['calc','∑','수량·시설 판단','품목별 지정수량과 시설 의무 확인'],['tools','◷','기한·수치 산정','신고·처리기한과 전문 계산'],['sources','§','판단 근거','법령 원문, 개정 및 검증 자료']];
 main.innerHTML=lawAlert()+'<div class="desk"><section class="hero"><div class="hero-copy"><h1><span>위험물 업무,</span><span>검토에서 기록까지</span></h1><p>접수 유형과 시설 조건을 입력하여 확인 항목, 법령 근거와 보완사항을 정리합니다.</p>'+button('새 검토 시작','new-menu','primary')+'</div>'+art(d)+'</section><section class="stats desk-status" aria-label="검토 현황">'+CASE_FILTERS.slice(1).map(([k,label])=>'<button type="button" class="stat '+(['fix','soon'].includes(k)?'warn':'')+'" data-action="case-filter" data-filter="'+k+'" aria-label="'+label+' '+caseCount(k)+'건, 검토함 보기"><span>'+label+'</span><strong>'+caseCount(k)+'</strong><span class="stat-arrow" aria-hidden="true">↗</span></button>').join('')+'</section><section class="desk-actions"><div class="sectionhead"><h2>판단 지원</h2></div><div class="desk-tiles">'+tiles.map(([v,i,t,desc])=>'<button class="tile" data-view="'+v+'"><span class="ticon" aria-hidden="true">'+i+'</span><div><strong>'+t+'</strong><p>'+desc+'</p></div><span class="go" aria-hidden="true">›</span></button>').join('')+'</div></section><section class="desk-records"><div class="sectionhead"><h2>최근 검토</h2>'+button('검토함 열기','case-list','small')+'</div>'+caseList([...state.cases].reverse().slice(0,3),false)+'</section><div class="desk-notice">'+note('2027. 2. 17. 경기도 위험물안전관리 조례 전부개정 시행 예정. 기준일 선택과 부칙 확인을 지원합니다. 실제 민원인·사업장 개인정보 또는 시설 도면은 입력하지 마세요. 검토 기록은 이 기기에만 자동 저장되니 중요한 건은 백업하세요.','warn')+'</div></div>';
}
const baseRender=render;
let lastPage='',pageAnimation=null;
function softEntry(el){
 if(reduction.matches||!el?.animate)return;
 pageAnimation?.cancel();
 pageAnimation=el.animate([{opacity:.35,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],{duration:260,easing:'cubic-bezier(.2,.7,.2,1)',fill:'none'});
}
render=function(){
 const key=[state.view,state.step,state.tools,state.active,state.caseFilter].join('|');
 baseRender();main.dataset.page=state.view;
 $('#menu').setAttribute('aria-expanded',String(!!$('#sidebar').classList.contains?.('open')));
 if(lastPage!==key){lastPage=key;softEntry(main)}
 refreshFrames();
};
const reduction=window.matchMedia('(prefers-reduced-motion: reduce)');
let motionPaused=reduction.matches,frameId=0,motionTime=0,lastFrame=0,canvases=[];
function refreshFrames(){canvases=[...document.querySelectorAll('canvas[data-motion-art]')].filter(c=>!c.closest('[hidden]'));$('#motionToggle').hidden=!canvases.length;if(!canvases.length){if(frameId)cancelAnimationFrame(frameId);frameId=0;lastFrame=0;return}drawFrames(0,true);if(!motionPaused)ensureFrame()}
function drawFrames(now,force=false){
 if(!force&&document.hidden)return;
 if(!force&&lastFrame&&now-lastFrame<32)return;
 if(!force){motionTime+=lastFrame?Math.min((now-lastFrame)/1000,.1):0;lastFrame=now}
 for(const canvas of canvases){
  if(!canvas.isConnected)continue;const box=canvas.getBoundingClientRect();
  if(box.width<2||box.height<2)continue;
  const visible=box.bottom>=0&&box.top<=window.innerHeight&&box.right>=0&&box.left<=window.innerWidth;
  if(!visible&&!force)continue;
  const ratio=Math.min(window.devicePixelRatio||1,2),w=Math.round(box.width*ratio),h=Math.round(box.height*ratio);
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  const ctx=canvas.getContext('2d');if(!ctx)continue;motionFrame(ctx,w,h,motionTime,appearanceFor(TANKFIELD_BASE,colorMode));
 }
}
function loop(now){frameId=0;if(motionPaused||document.hidden)return;drawFrames(now);ensureFrame()}
function ensureFrame(){if(canvases.length&&!frameId&&!motionPaused&&!document.hidden)frameId=requestAnimationFrame(loop)}
function setPaused(value){motionPaused=!!value;if(frameId){cancelAnimationFrame(frameId);frameId=0}lastFrame=0;if(motionPaused)drawFrames(0,true);else ensureFrame();syncMotionButton()}
function syncMotionButton(){const b=document.getElementById('motionToggle');if(b){b.textContent=motionPaused?'▶ 재생':'Ⅱ 멈춤';b.setAttribute('aria-pressed',String(motionPaused));b.setAttribute('aria-label',motionPaused?'홈 그래픽 재생':'홈 그래픽 일시정지')}}
function syncAppearance(){
 const b=document.getElementById('appearanceToggle');if(!b)return;
 b.textContent=colorMode==='dark'?'☀ 밝게':'☾ 어둡게';b.setAttribute('aria-pressed',String(colorMode==='light'));
 b.setAttribute('aria-label',colorMode==='dark'?'밝은 화면으로 전환':'어두운 화면으로 전환');
}
function setAppearance(mode){
 colorMode=mode==='light'?'light':'dark';document.body.dataset.appearance=colorMode;setPref('appearance',colorMode);
 syncAppearance();drawFrames(0,true); // no page render: preserve current form values, focus and view.
}

$('#appearanceToggle').onclick=()=>setAppearance(colorMode==='dark'?'light':'dark');
$('#motionToggle').onclick=()=>setPaused(!motionPaused);
document.addEventListener('visibilitychange',()=>{lastFrame=0;if(document.hidden){if(frameId)cancelAnimationFrame(frameId);frameId=0}else{refreshFrames()}});
window.addEventListener('resize',()=>{if(motionPaused)drawFrames(0,true);else ensureFrame()});
window.addEventListener('scroll',()=>{if(motionPaused)drawFrames(0,true)},{passive:true});
reduction.addEventListener?.('change',e=>setPaused(e.matches));
$('#menu').textContent='업무 메뉴';
$('#menu').setAttribute('aria-controls','sidebar');
$('#menu').onclick=()=>{const open=$('#sidebar').classList.toggle('open');$('#menu').setAttribute('aria-expanded',String(!!open))};
$('#closeMenu').onclick=()=>{$('#sidebar').classList.remove('open');$('#menu').setAttribute('aria-expanded','false');$('#menu').focus?.()};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#sidebar').classList.contains?.('open'))$('#closeMenu').onclick()});
// No demo data on launch. Records are restored from this browser only.
document.body.dataset.theme='d01';document.body.dataset.layout='topbar';document.body.dataset.font='sans';document.body.dataset.appearance=colorMode;
syncAppearance();syncMotionButton();render();
updateLaw();

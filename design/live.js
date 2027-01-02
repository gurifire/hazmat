/* Fixed final release: one Tankfield animation, D01 layout, no comparison UI. */
let colorMode=prefs().appearance==='light'?'light':'dark';
function art(d){return '<div class="motion-art" aria-hidden="true"><canvas data-motion-art="m01" width="310" height="270"></canvas></div>'}
// 순서: 홈 → 설명서·업무 안내 → 검토하기(검토·판단·계산) → 처분 → 서식·법령
const FIELD_MENU=[
 ['home','◈','홈'],['manual','?','사용설명서'],['guide','▦','업무흐름 및 기준'],
 ['cases','▤','업무 검토'],['calc','∑','위험물 업무판단'],['tools','◷','실무 계산기'],
 ['forms','▥','별표·서식'],['lawfind','§','법령 찾기'],['sources','↻','개정 내역']
];
renderNav=function(){
 const current=['report','case','tasks'].includes(state.view)?'cases':state.view;
 $('#crumb').textContent=FIELD_MENU.find(x=>x[0]===current)?.[2]||'검토 결과';
 $('#nav').innerHTML='<div class="navgroup">'+FIELD_MENU.map(([k,i,t])=>'<button type="button" class="'+(current===k?'active':'')+'" data-view="'+k+'" '+(current===k?'aria-current="page"':'')+'><span class="navicon" aria-hidden="true">'+i+'</span><span>'+t+(k==='sources'&&newChanges().length?' <b class="navcount" aria-label="새 개정 알림">'+newChanges().length+'</b>':'')+'</span></button>').join('')+'</div>';
}
home=function(){
 const d=TANKFIELD_BASE;
 const tiles=[['manual','?','사용설명서','처음이면 여기부터 보세요'],['guide','▦','업무흐름 및 기준','업무 순서와 시설 기준'],['calc','∑','위험물 업무판단','품목별 지정수량과 시설 의무 확인'],['tools','◷','실무 계산기','신고·처리기한, 지정수량 배수, 임시저장 종료일'],['forms','▥','별표·서식','신청서·신고서를 한글이나 PDF로 받기'],['lawfind','§','법령 찾기','단어로 조문·별표·서식 찾기'],['sources','↻','개정 내역','바뀐 법령과 신구대비표']];
 main.innerHTML=lawAlert()+lateAlert()+'<div class="desk"><section class="hero"><div class="hero-copy"><h1><span>수량과 시설만 넣으면</span><span>위험물 기준이 한눈에</span></h1><p>지정수량 배수와 법정의무, 설치할 설비, 처리기한을 법령 근거와 함께 보여줍니다.</p>'+button('새 검토 시작','new-menu','primary')+'</div>'+art(d)+'</section><section class="stats desk-status" aria-label="사용설명서와 검토 현황"><button type="button" class="stat stat-man" data-view="manual"><span class="ticon" aria-hidden="true">?</span><b>사용설명서</b><span class="stat-arrow" aria-hidden="true">↗</span></button>'+[['open','진행 중'],['soon','7일 내 기한'],['done','검토 완료']].map(([k,label])=>'<button type="button" class="stat '+(k==='soon'?'warn':'')+'" data-action="case-filter" data-filter="'+k+'" aria-label="'+label+' '+caseCount(k)+'건, 업무 검토 보기"><span>'+label+'</span><strong>'+caseCount(k)+'</strong><span class="stat-arrow" aria-hidden="true">↗</span></button>').join('')+'</section><section class="desk-actions"><div class="sectionhead"><h2>판단 지원</h2></div><div class="desk-tiles">'+tiles.filter(x=>x[0]!=='manual').map(([v,i,t,desc])=>'<button class="tile" data-view="'+v+'"><span class="ticon" aria-hidden="true">'+i+'</span><div><strong>'+t+'</strong><p>'+desc+'</p></div><span class="go" aria-hidden="true">›</span></button>').join('')+'</div></section><section class="desk-records"><div class="sectionhead"><h2>최근 검토</h2>'+button('업무 검토 열기','case-list','small')+'</div>'+caseList([...state.cases].reverse().slice(0,3),false)+'</section></div>';
}
const baseRender=render;
let lastPage='',lastTab='',animations=[];
// 메인 메뉴: 화면 전체가 아래에서 올라온다. 화면 안의 탭: 제목·탭은 그대로 두고 아래 내용만 제자리에서 바뀐다.
function play(els,frames,options){
 animations.forEach(a=>a.cancel());animations=[];
 if(reduction.matches)return;
 animations=els.filter(el=>el?.animate).map(el=>el.animate(frames,options));
}
function softEntry(el){
 play([el],[{opacity:.35,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],{duration:700,easing:'cubic-bezier(.22,.61,.36,1)',fill:'none'});
}
function softSwap(){
 const bar=main.querySelector?.(':scope>.tooltabs,:scope>.steps'),els=[];
 if(bar)for(let el=bar.nextElementSibling;el;el=el.nextElementSibling)els.push(el);else els.push($('#taskResults'));
 play(els,[{opacity:.3},{opacity:1}],{duration:150,easing:'ease-out',fill:'none'});
}
render=function(){
 const page=state.view+(state.view==='case'?'|'+state.active:''),tab=[state.step,state.tools,state.caseFilter,state.group,state.guide.tab,state.guide.flow].join('|');
 baseRender();main.dataset.page=state.view;
 $('#menu').setAttribute('aria-expanded',String(!!$('#sidebar').classList.contains?.('open')));
 if(lastPage!==page)softEntry(main);else if(lastTab!==tab)softSwap();
 lastPage=page;lastTab=tab;
 refreshFrames();
};
const reduction=window.matchMedia('(prefers-reduced-motion: reduce)');
let motionPaused=reduction.matches,frameId=0,motionTime=0,lastFrame=0,canvases=[];
function refreshFrames(){canvases=[...document.querySelectorAll('canvas[data-motion-art]')].filter(c=>!c.closest('[hidden]'));if(!canvases.length){if(frameId)cancelAnimationFrame(frameId);frameId=0;lastFrame=0;return}drawFrames(0,true);if(!motionPaused)ensureFrame()}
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
function setPaused(value){motionPaused=!!value;if(frameId){cancelAnimationFrame(frameId);frameId=0}lastFrame=0;if(motionPaused)drawFrames(0,true);else ensureFrame()}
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
document.addEventListener('visibilitychange',()=>{lastFrame=0;if(document.hidden){if(frameId)cancelAnimationFrame(frameId);frameId=0}else{refreshFrames()}});
window.addEventListener('resize',()=>{if(motionPaused)drawFrames(0,true);else ensureFrame()});
window.addEventListener('scroll',()=>{if(motionPaused)drawFrames(0,true)},{passive:true});
reduction.addEventListener?.('change',e=>setPaused(e.matches));
$('#menu').textContent='업무 메뉴';
$('#menu').setAttribute('aria-controls','sidebar');
$('#menu').onclick=()=>{const open=$('#sidebar').classList.toggle('open');$('#menu').setAttribute('aria-expanded',String(!!open))};
$('#closeMenu').onclick=()=>{$('#sidebar').classList.remove('open');$('#menu').setAttribute('aria-expanded','false');$('#menu').focus?.()};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#sidebar').classList.contains?.('open'))$('#closeMenu').onclick()});
// 줄바꿈: 「별표 17」「30,000 L」「10배 이상」처럼 붙여 읽는 말과 가운뎃점 앞은 한 줄에 묶는다. 글자는 바꾸지 않아 복사와 검색에 영향이 없다.
const KEEP=/(?:별표|서식|소화난이도|약|최대) ?[\dⅠ-Ⅴ][\d,.]*(?:의\d+)?(?: ?(?:L|kg|km|cm|mm|m|배)(?![A-Za-z가-힣]))?|\d[\d,.]* ?(?:만|천|억)? ?(?:L|kg|km|cm|mm|m|㎡|㎥|㎜|㎝|℃|배|개|명|일|년|개월|회|층|분|%)(?![A-Za-z])(?:(?: ?(?:이상|이하|미만|초과|이내))(?![가-힣])|에서)?|[가-힣A-Za-z\d)」㎡℃] ?·/g;
function keepWords(root){
 if(!document.createTreeWalker)return;
 const w=document.createTreeWalker(root,4),list=[];let n;
 while(n=w.nextNode())if(n.data.length>3&&/[·\d]/.test(n.data)&&!n.parentElement?.closest('w-k,select,textarea,script,style,svg,.lawtext,.lf-table,mark'))list.push(n);
 // 칸으로 나뉜 상자(flex·grid)의 글자는 쪼개면 배치가 바뀌므로 그대로 둔다.
 for(const n of list){if(/flex|grid/.test(getComputedStyle(n.parentElement).display))continue;const s=n.data;KEEP.lastIndex=0;let m,at=0,f=null;while(m=KEEP.exec(s)){if(!/[ ·㎡㎥㎜㎝℃%]/.test(m[0]))continue;f||=document.createDocumentFragment();f.append(s.slice(at,m.index));const e=document.createElement('w-k');e.textContent=m[0];f.append(e);at=m.index+m[0].length}if(f){f.append(s.slice(at));n.replaceWith(f)}}
}
if(window.MutationObserver)new MutationObserver(ms=>{for(const m of ms)for(const x of m.addedNodes)if(x.nodeType===1&&x.localName!=='w-k'&&x.isConnected)keepWords(x)}).observe(main,{childList:true,subtree:true});
if($('footer')?.nodeType)keepWords($('footer'));
// No demo data on launch. Records are restored from this browser only.
document.body.dataset.theme='d01';document.body.dataset.layout='topbar';document.body.dataset.font='sans';document.body.dataset.appearance=colorMode;
syncAppearance();render();
updateLaw();

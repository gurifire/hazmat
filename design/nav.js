/* 뒤로가기: 휴대폰 뒤로가기와 브라우저 ←로 앱 안의 이전 화면에 돌아간다.
   - 메뉴 화면, 검토 건, 검토 단계를 옮기면 기록을 하나 쌓는다. 화면 안의 탭(계산기·편람·검토함 구분)은 쌓지 않고 마지막 탭만 기억한다.
   - 업무 메뉴와 설치 창이 열려 있으면 그것부터 닫는다. 첫 화면에서는 두 번 눌러야 앱을 나간다(아래 armExit).
   - 단추로 바로 앞 화면에 돌아가면 새로 쌓지 않고 기록을 되돌려, 두 화면을 오가는 반복이 생기지 않는다. */
const navPos=new Map(),navKey=()=>state.view+(['case','report'].includes(state.view)?'|'+state.active:'')+(state.view==='case'?'|'+state.step:'')+(state.view==='guide'&&state.guide.work?'|'+(WC_MAP[state.guide.work]?.[0]||state.guide.work):'');
const navNow=()=>history.state?.nav||null,navSnap=o=>({...o,key:navKey(),view:state.view,active:state.active,step:state.step,tools:state.tools,filter:state.caseFilter,group:state.group,q:state.filter,tab:state.guide.tab,fac:state.guide.facility,flow:state.guide.flow,work:state.guide.work,br:state.guide.br});
const navWrite=(o,push)=>{try{history[push?'pushState':'replaceState']({nav:navSnap(o)},'')}catch(e){}};
let navRestoring=false,navWaiting=0,navReady=false,navId=0;
const newId=()=>Date.now().toString(36)+'-'+(++navId);
// 휴대폰 브라우저가 되돌리기를 무시하면 응답(popstate)이 오지 않는다. 기다리다 멈추지 않게 그 자리를 지금 화면으로 삼는다.
let navTimer=0;
function navBack(n){navWaiting++;history.go(n);clearTimeout(navTimer);navTimer=setTimeout(()=>{if(!navWaiting||homeTimer)return;navWaiting=0;const s=navNow();navWrite({id:newId(),idx:s?.idx||0,prev:s?.ov?s.prev||'':s?.prev||''},false)},1200)}
// 홈 기록까지 되돌린다. 브라우저가 오래된 기록(50개 초과)을 지워 그만큼 갈 수 없으면 거리를 줄여 다시 하고, 더 갈 곳이 없으면 그 자리를 홈으로 삼는다.
let homeTimer=0,homeEnd=false;
function backHome(n){
 if(homeEnd)n=0;homeEnd=false;
 if(n<1){navWrite({id:newId(),idx:0,prev:''},false);return}
 const all=history.length-1;n=Math.min(n,all);homeEnd=n===all;
 navBack(-n);homeTimer=setTimeout(()=>{homeTimer=0;navWaiting=0;homeEnd=false;if(navKey()==='home')backHome(Math.floor(n/2));else syncNav()},250);
}
function syncNav(){
 if(navRestoring||navWaiting)return;
 const cur=navNow(),key=navKey();
 if(!navReady){navReady=true;navWrite({id:newId(),idx:cur?.idx||0,prev:cur?.prev||'',g:cur?.g},false);if(key==='home'&&cur?.idx>0)backHome(cur.idx+(cur.ov?1:0));return}
 if(!cur){navWrite({id:newId(),idx:0,prev:''},false);return}
 // 홈으로 가면 쌓인 기록을 모두 되돌려, 홈에서 뒤로 갈 때 예전 화면이 나오지 않게 한다.
 if(key==='home'&&cur.idx>0){backHome(cur.idx+(cur.ov?1:0));return}
 // 업무 메뉴에서 화면을 고른 경우: 메뉴 자리를 새 화면으로 바꾼다.
 if(cur.ov){if(cur.key===key)navBack(-1);else if(cur.prev===key)navBack(-2);else navWrite({id:newId(),idx:cur.idx+1,prev:cur.key},false);return}
 if(cur.key===key)navWrite({id:cur.id,idx:cur.idx,prev:cur.prev,g:cur.g},false);
 else if(cur.prev===key)navBack(-1);
 else navWrite({id:newId(),idx:cur.idx+1,prev:cur.key},true);
}
const overlayOpen=()=>$('#sidebar').classList.contains('open')||$('#installDialog').open||$('#lawDialog').open;
function closeOverlay(){$('#sidebar').classList.remove('open');for(const d of [$('#installDialog'),$('#lawDialog')])if(d.open)d.close();$('#menu').setAttribute('aria-expanded','false')}
function syncOverlay(){
 if(navRestoring||navWaiting||!navReady)return;
 const cur=navNow(),inst=$('#installDialog').open,open=overlayOpen()&&!(inst&&dialogAuto);if(!cur)return;
 $('#menu').setAttribute('aria-expanded',String($('#sidebar').classList.contains('open')));
 if(open&&!cur.ov)navWrite({id:cur.id,idx:cur.idx,prev:cur.prev,ov:inst?2:1},true);
 // 홈에서 설치 창을 닫을 때는 뒤로 이동하지 않는다. QR로 들어온 휴대폰에서는 그대로 앱을 빠져나가거나 멈출 수 있다.
 else if(!open&&cur.ov&&state.view==='home'&&cur.ov===2)navWrite({id:cur.id,idx:0,prev:'',g:1},false);
 else if(!open&&cur.ov)navBack(-1);
 else if(!overlayOpen()&&dialogAuto){dialogAuto=false;armExit()}
}
const navRender=render;
render=function(){navRender();syncNav()};
window.addEventListener('popstate',()=>{
 const s=navNow();
 // 단추로 되돌린 경우: 화면은 이미 맞으므로 기록만 맞춘다.
 if(navWaiting){clearTimeout(homeTimer);homeTimer=0;navWaiting--;if(!navWaiting)clearTimeout(navTimer);if(!navWaiting){syncNav();if(!navWaiting)homeEnd=false;syncOverlay()}return}
 if(overlayOpen()){navRestoring=true;closeOverlay();navRestoring=false;if(s?.key===navKey())return}
 if(!s)return;
 if(state.view==='home'&&s.view==='home'&&!s.g&&!s.ov){toast('뒤로가기를 한 번 더 누르면 종료됩니다.');return}
 // 지운 검토 건의 화면은 건너뛴다.
 if(['case','report'].includes(s.view)&&s.active&&!state.cases.some(c=>c.id===s.active)){if(s.idx>0){history.back();return}s.view='cases'}
 Object.assign(state,{view:s.view,step:s.step,tools:s.tools,caseFilter:s.filter,group:s.group,filter:s.q||''});if(s.active&&state.cases.some(c=>c.id===s.active))state.active=s.active;
 state.guide.tab=s.tab;state.guide.facility=s.fac;Object.assign(state.guide,{flow:s.flow||'work',work:s.work||'',br:s.br||0});if(s.work)Object.assign(state.guide,{situ:wcGroup(s.work),last:s.work});
 navRestoring=true;render();navRestoring=false;
 navWrite({id:s.id,idx:s.idx,prev:s.prev,g:s.g},false);
 window.scrollTo({top:navPos.get(s.id)||0,behavior:'instant'});
});
// 홈에서 두 번 눌러 종료: 홈을 만지면 같은 홈 기록(g)을 하나 더 쌓는다. 첫 번째 뒤로가기는 그 기록만 없애고 안내하며, 두 번째에 앱을 나간다.
// 크롬은 화면을 만지기 전에 쌓은 기록을 건너뛰므로 손댄 순간에 쌓는다.
function armExit(){const s=navNow();if(state.view!=='home'||!s||s.key!=='home'||s.g||s.ov||s.idx||navWaiting||overlayOpen()||navigator.userActivation?.isActive===false)return;navWrite({id:newId(),idx:0,prev:'',g:1},true)}
for(const e of ['click','touchend','keydown'])document.addEventListener(e,armExit,true);
// 업무 검색어도 돌아왔을 때 그대로 둔다.
document.addEventListener('change',e=>{if(e.target.id==='taskSearch')syncNav()});
if('scrollRestoration' in history)history.scrollRestoration='manual';
window.addEventListener('scroll',()=>{const s=navNow();if(s&&!navWaiting&&!s.ov&&!overlayOpen())navPos.set(s.id,window.scrollY)},{passive:true});
{const o=new MutationObserver(syncOverlay);o.observe($('#sidebar'),{attributes:true,attributeFilter:['class']});for(const d of [$('#installDialog'),$('#lawDialog')])o.observe(d,{attributes:true,attributeFilter:['open']})}

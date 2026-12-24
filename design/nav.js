/* 뒤로가기: 휴대폰 뒤로가기와 브라우저 ←로 앱 안의 이전 화면에 돌아간다.
   - 메뉴 화면, 검토 건, 검토 단계를 옮기면 기록을 하나 쌓는다. 화면 안의 탭(계산기·편람·검토함 구분)은 쌓지 않고 마지막 탭만 기억한다.
   - 업무 메뉴와 설치 창이 열려 있으면 그것부터 닫는다. 첫 화면에서 뒤로 가면 앱을 나간다.
   - 단추로 바로 앞 화면에 돌아가면 새로 쌓지 않고 기록을 되돌려, 두 화면을 오가는 반복이 생기지 않는다. */
const navPos=new Map(),navKey=()=>state.view+(['case','report'].includes(state.view)?'|'+state.active:'')+(state.view==='case'?'|'+state.step:'');
const navNow=()=>history.state?.nav||null,navSnap=o=>({...o,key:navKey(),view:state.view,active:state.active,step:state.step,tools:state.tools,filter:state.caseFilter,group:state.group,q:state.filter,tab:state.guide.tab,fac:state.guide.facility});
const navWrite=(o,push)=>{try{history[push?'pushState':'replaceState']({nav:navSnap(o)},'')}catch(e){}};
let navRestoring=false,navWaiting=0,navReady=false,navId=0;
const newId=()=>Date.now().toString(36)+'-'+(++navId);
function navBack(n){navWaiting++;history.go(n)}
function syncNav(){
 if(navRestoring||navWaiting)return;
 const cur=navNow(),key=navKey();
 if(!navReady){navReady=true;navWrite({id:newId(),idx:cur?.idx||0,prev:cur?.prev||''},false);return}
 if(!cur){navWrite({id:newId(),idx:0,prev:''},false);return}
 // 업무 메뉴에서 화면을 고른 경우: 메뉴 자리를 새 화면으로 바꾼다.
 if(cur.ov){if(cur.key===key)navBack(-1);else if(cur.prev===key)navBack(-2);else navWrite({id:newId(),idx:cur.idx+1,prev:cur.key},false);return}
 if(cur.key===key)navWrite({id:cur.id,idx:cur.idx,prev:cur.prev},false);
 else if(cur.prev===key)navBack(-1);
 else navWrite({id:newId(),idx:cur.idx+1,prev:cur.key},true);
}
const overlayOpen=()=>$('#sidebar').classList.contains('open')||$('#installDialog').open||$('#lawDialog').open;
function closeOverlay(){$('#sidebar').classList.remove('open');for(const d of [$('#installDialog'),$('#lawDialog')])if(d.open)d.close();$('#menu').setAttribute('aria-expanded','false')}
function syncOverlay(){
 if(navRestoring||navWaiting||!navReady)return;
 const cur=navNow(),open=overlayOpen();if(!cur)return;
 $('#menu').setAttribute('aria-expanded',String($('#sidebar').classList.contains('open')));
 if(open&&!cur.ov)navWrite({id:cur.id,idx:cur.idx,prev:cur.prev,ov:1},true);
 else if(!open&&cur.ov)navBack(-1);
}
const navRender=render;
render=function(){navRender();syncNav()};
window.addEventListener('popstate',()=>{
 const s=navNow();
 // 단추로 되돌린 경우: 화면은 이미 맞으므로 기록만 맞춘다.
 if(navWaiting){navWaiting--;if(!navWaiting){syncNav();syncOverlay()}return}
 if(overlayOpen()){navRestoring=true;closeOverlay();navRestoring=false;if(s?.key===navKey())return}
 if(!s)return;
 // 지운 검토 건의 화면은 건너뛴다.
 if(['case','report'].includes(s.view)&&s.active&&!state.cases.some(c=>c.id===s.active)){if(s.idx>0){history.back();return}s.view='cases'}
 Object.assign(state,{view:s.view,step:s.step,tools:s.tools,caseFilter:s.filter,group:s.group,filter:s.q||''});if(s.active&&state.cases.some(c=>c.id===s.active))state.active=s.active;
 state.guide.tab=s.tab;state.guide.facility=s.fac;
 navRestoring=true;render();navRestoring=false;
 navWrite({id:s.id,idx:s.idx,prev:s.prev},false);
 window.scrollTo({top:navPos.get(s.id)||0,behavior:'instant'});
});
// 업무 검색어도 돌아왔을 때 그대로 둔다.
document.addEventListener('change',e=>{if(e.target.id==='taskSearch')syncNav()});
if('scrollRestoration' in history)history.scrollRestoration='manual';
window.addEventListener('scroll',()=>{const s=navNow();if(s&&!navWaiting&&!s.ov&&!overlayOpen())navPos.set(s.id,window.scrollY)},{passive:true});
{const o=new MutationObserver(syncOverlay);o.observe($('#sidebar'),{attributes:true,attributeFilter:['class']});for(const d of [$('#installDialog'),$('#lawDialog')])o.observe(d,{attributes:true,attributeFilter:['open']})}

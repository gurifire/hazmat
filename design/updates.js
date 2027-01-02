/* 앱 업데이트 한 줄(첫 화면, 조례 소식 아래)과 「개정 내역」의 앱 업데이트 목록.
   알릴 내용은 src/updates.json 맨 위에 더한다. 중요한 것만 적는다(새 기능, 판정·기준이 바뀐 것, 쓰는 방법이 바뀐 것).
   - 휴대폰·웹: 항상 최신이므로 바뀐 내용만 알린다. 30일 동안 최대 3건, 닫으면 다시 나오지 않는다.
   - PC용 파일: 중요한 업데이트가 있는 새 버전이 나오면 새 파일 받기를 알린다. 새 파일로 바꿀 때까지 계속 나온다. */
const UP_KEEP=30,UP_MAX=3,pcFile=()=>!WEB&&!IOS&&!ANDROID;
const upNewer=()=>(LAW_DATA.updates||[]).filter(x=>verNum(x.v)>verNum(APP_VERSION));
const upFresh=()=>{const s=prefs().upSeen;return UPDATES.filter(x=>{const n=daysBetween(x.d,TODAY());return n>=0&&n<=UP_KEEP&&!(s&&verNum(x.v)<=verNum(s))}).slice(0,UP_MAX)};
const upTitle=a=>esc(a[0].t)+(a.length>1?' 외 '+(a.length-1)+'건':'');
function drawUpdate(){
 const pc=pcFile(),a=state.view!=='home'?[]:pc?upNewer():upFresh(),old=$('#upNews'),key=pc+a.map(x=>x.v).join();
 if(!a.length){old?.remove();return}if(old?.dataset.key===key)return;old?.remove();
 const l=document.createElement('div'),arrow='<span class="arrow" aria-hidden="true">›</span>',late=!document.documentElement.classList.contains('boot');
 l.id='upNews';l.className='strip'+(late?' shut':'');l.dataset.key=key;l.setAttribute('role','status');
 l.innerHTML='<div>'+(pc?'<a class="strip-go" target="_blank" rel="noopener noreferrer" href="'+APP_URL+'?pcfile"><i></i><b>새 버전 V'+esc(LAW_DATA.app)+'</b><em>'+upTitle(a)+'</em><u>새 파일 받기'+arrow+'</u></a>'
  :'<button type="button" class="strip-go" data-update="open"><i></i><b>업데이트</b><em>'+upTitle(a)+'</em><u><span class="wide">달라진 점 </span>보기'+arrow+'</u></button><button type="button" class="strip-x" data-update="seen" aria-label="확인했음, 업데이트 알림 닫기"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9"/></svg></button>')+'</div>';
 main.before(l);alignStrip();joinStrip();if(late)requestAnimationFrame(()=>requestAnimationFrame(()=>{l.classList.remove('shut');joinStrip()}));
}
function closeUpdate(){
 setPref('upSeen',UPDATES[0].v);toast('확인했습니다. 개정 내역에서 다시 볼 수 있습니다.');const l=$('#upNews');if(!l)return;
 l.inert=true;l.classList.add('bye');setTimeout(()=>{l.classList.add('shut');joinStrip()},moveMs()*.35);setTimeout(()=>{l.remove();joinStrip()},moveMs()*1.4);
}
function openUpdates(){go('sources');setTimeout(()=>{const c=$('#appUpdates');if(c&&state.view==='sources')glideTo(c,16+($('.top')&&getComputedStyle($('.top')).position==='sticky'?$('.top').offsetHeight:0))},moveMs()*.75)}
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-update]');if(!b)return;b.dataset.update==='open'?openUpdates():closeUpdate()});
const sourcesBase=sources;
sources=function(){sourcesBase();const n=pcFile()?upNewer():[],row=x=>'<li><span class="muted">'+kday(x.d)+' · V'+esc(x.v)+'</span><strong>'+esc(x.t)+'</strong><span>'+esc(x.x)+'</span></li>';
 main.insertAdjacentHTML('beforeend','<section class="card topgap" id="appUpdates"><h2>앱 업데이트</h2>'+(n.length?'<h3>새 파일에서 바뀐 점</h3><ul class="up-list">'+n.map(row).join('')+'</ul><a class="btn" target="_blank" rel="noopener noreferrer" href="'+APP_URL+'?pcfile">새 파일 받기 ↗</a><h3 class="topgap">지금 파일에 있는 것</h3>':'')+'<ul class="up-list">'+UPDATES.map(row).join('')+'</ul></section>')};
const updateRender=render;
render=function(){updateRender();drawUpdate()};
drawUpdate();

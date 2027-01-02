/* 홈 화면 설치 · QR 공유 · PC용 파일. 웹으로 열었을 때만 설치 기능을 켠다. */
const APP_URL='{{URL}}',WEB=location.protocol==='https:'||location.protocol==='http:';
const UA=navigator.userAgent||'',IOS=/iPhone|iPad|iPod/.test(UA)||/Macintosh/.test(UA)&&navigator.maxTouchPoints>1,ANDROID=/Android/.test(UA)||/X11; Linux/.test(UA)&&navigator.maxTouchPoints>0; // 큰 태블릿의 Chrome은 PC(X11; Linux)라고 접속한다
const IN_APP=/KAKAOTALK|NAVER\(|DaumApps|FBAN|FBAV|Instagram|Line\/|; wv\)/i.test(UA);
const installed=()=>window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
let dialogAuto=false,installEvent=null,installWaited=false,manual=false,appHere=false,promptShown=false;
// 사용자가 상단 안내를 직접 닫았는지. 설치를 마쳤다는 표시(installLater)와 섞지 않아, 앱을 지운 기기에는 다시 안내한다.
const installNo=()=>prefs().installNo||IOS&&prefs().installLater;
if(WEB){
 const l=document.createElement('link');l.rel='manifest';l.href='app.webmanifest';document.head.append(l);
 document.querySelector('link[rel=apple-touch-icon]').href='icons/icon-180.png';
 if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
}
// 설치한 앱을 태블릿에서 열면 상태표시줄이 화면 위를 덮는데, 높이도 화면 크기도 그대로 알려 주지 않는 기기가 있다.
// 값을 보고 판단하지 않고, 주소창 없이 열린 터치 기기의 넓은 화면이면 항상 위를 비운다.
const barGap=()=>document.documentElement.toggleAttribute('data-bar',!IOS&&navigator.maxTouchPoints>0&&!window.matchMedia('(display-mode: browser)').matches&&innerWidth>720);
const screenInfo=()=>'앱 V'+APP_VERSION+' · 화면 '+innerWidth+'×'+innerHeight+' / 기기 '+screen.width+'×'+screen.height+(installed()?' · 설치 앱':' · 브라우저')+(document.documentElement.hasAttribute('data-bar')?' · 위 여백':'');
barGap();addEventListener('resize',barGap);
// 켜 둔 앱은 새 버전을 올려도 예전 화면이 남는다. 홈 화면에 있고 입력 중이 아니면 바로 새로 고치고(버전마다 한 번), 다른 화면이면 알림 줄을 띄운다.
async function freshApp(){
 if(!WEB||document.hidden)return;
 try{const v=(await(await fetch('hazmat-law.json',{cache:'no-cache'})).json()).app;
  if(!v||verNum(v)<=verNum(APP_VERSION))return;
  if(state.view==='home'&&!state.dirty&&!document.querySelector('dialog[open]')&&sessionStorage.getItem('hazmat-fresh')!==v){sessionStorage.setItem('hazmat-fresh',v);location.reload();return}
  if(document.querySelector('.fresh-bar'))return;
  const d=document.createElement('div');d.className='fresh-bar';d.setAttribute('role','status');d.innerHTML='<span>새 버전이 나왔습니다</span><button type="button" class="btn small primary">새로 고침</button>';
  d.querySelector('button').onclick=()=>{if(state.dirty)saveNow();location.reload()};document.body.append(d)}catch{}
}
setInterval(freshApp,600000);
document.addEventListener('visibilitychange',freshApp);
const steps=a=>'<ol class="steps-list">'+a.map(x=>'<li>'+x+'</li>').join('')+'</ol>';
const CHROME='intent://'+APP_URL.replace('https://','')+'?install=1#Intent;scheme=https;package=com.android.chrome;end',chromeButton=()=>'<a class="btn primary wide-btn" href="'+CHROME+'">Chrome에서 열기</a>';
function installGuide(){
 if(installed())return '<p>이미 앱으로 실행 중입니다.</p>';
 if(!WEB)return '<p>휴대폰으로 아래 QR을 찍으면 설치할 수 있습니다.</p>';
 if(IN_APP&&ANDROID)return '<p>지금 화면에서는 설치할 수 없습니다. Chrome에서 열어 설치하세요.</p>'+chromeButton();
 if(IN_APP&&IOS)return '<p>지금 화면에서는 설치할 수 없습니다.</p>'+steps(['화면의 메뉴(⋯ 또는 공유)를 누릅니다.','<b>Safari로 열기</b>를 누릅니다.','다시 설치 안내가 나옵니다.']);
 if(IOS)return '<p>아이폰은 아래 순서로 설치합니다.</p>'+steps(['Safari의 <b>공유 버튼</b>(네모에 위쪽 화살표)을 누릅니다. 안 보이면 ⋯ 안에 있습니다.','<b>홈 화면에 추가</b>를 누릅니다.','오른쪽 위 <b>추가</b>를 누릅니다.']);
 // 휴대폰은 버튼을 처음부터 보여 준다. 브라우저가 아직 준비되지 않았는데 누르면 메뉴로 설치하는 방법을 보여 준다.
 if(installEvent||ANDROID&&!manual)return (ANDROID?'<p>아래 버튼을 누르고, 휴대폰이 물으면 <b>「설치」</b>를 누르세요.</p>':'<p>누르면 홈 화면에 아이콘이 생깁니다.</p>')+'<button type="button" class="btn primary wide-btn" data-install="prompt">홈 화면에 설치하기</button>';
 if(ANDROID){const etc=/SamsungBrowser|Firefox|Whale/.test(UA);return steps(['오른쪽 위 <b>⋮</b>를 누릅니다. 삼성 인터넷은 아래 <b>≡</b>를 누릅니다.','<b>앱 설치</b> 또는 <b>홈 화면에 추가</b>를 누릅니다. 삼성 인터넷은 <b>현재 페이지 추가 → 홈 화면</b>입니다.'])+(etc?'<p>또는</p>'+chromeButton():'')}
 if(!installWaited)return '<p>설치를 준비하고 있습니다…</p>';
 return '<p>이미 설치했다면 홈 화면의 아이콘으로 여세요. 설치 버튼이 나오지 않으면 직접 추가할 수 있습니다.</p>'+steps(['브라우저 메뉴(⋮ 또는 ≡)를 누릅니다.','<b>앱 설치</b> 또는 <b>홈 화면에 추가</b>를 누릅니다.']);
}
const QR='{{QR}}';
let dialogMode='';
function drawDialog(){
 if(!dialogMode)return;
 if(dialogMode==='pc'){$('#installBody').innerHTML='<h2>PC용 새 파일 받기</h2><p>V'+APP_VERSION+' 파일을 내려받아 Chrome 또는 Edge로 엽니다.</p><a class="btn primary wide-btn" href="{{FILE}}" download="{{FILE}}">새 파일 받기</a>';return}
 const share=dialogMode==='share';
 $('#installBody').innerHTML='<h2>'+(share?'설치와 공유':'홈 화면에 설치')+'</h2>'+installGuide()+(share?
  '<h3>휴대폰에 전달</h3><p>QR을 찍으면 설치 안내가 열립니다.</p><div class="qr">'+QR+'</div><p class="qr-url">'+esc(APP_URL)+'</p>'+
  '<h3>PC용 파일</h3>'+(WEB?'<p>내려받아 Chrome 또는 Edge로 엽니다. 인터넷이 되면 파일에서도 법령 개정이 자동 반영됩니다.</p><a class="btn wide-btn" href="{{FILE}}" download="{{FILE}}">PC용 파일 받기</a>':'<p>새 버전은 아래 주소에서 받습니다.</p><a class="btn wide-btn" target="_blank" rel="noopener noreferrer" href="'+APP_URL+'">최신 앱 열기 ↗</a>')+
  '<h3>인터넷이 막힌 PC</h3><p>다른 기기에서 법령 자료를 받아 PC로 옮긴 뒤 <b>개정 내역</b> 화면의 <b>법령 자료 파일 열기</b>로 여세요. 검토 기록은 그대로입니다.</p>'+(WEB?'<a class="btn wide-btn" href="hazmat-law.json" download="법령자료.json">법령 자료 받기</a>':'<a class="btn wide-btn" target="_blank" rel="noopener noreferrer" href="'+APP_URL+'hazmat-law.json">법령 자료 열기 ↗</a>')+'<p class="muted">'+screenInfo()+'</p>':'');
}
// auto: 사용자가 누르지 않았는데 저절로 연 창. 방문 기록을 쌓지 않고, 닫은 뒤 다시 저절로 열지 않는다.
function openDialog(mode,auto=false){dialogAuto=auto;if(auto)promptShown=true;dialogMode=mode;manual=false;drawDialog();const d=$('#installDialog');if(!d.open)d.showModal();if(!installWaited)setTimeout(()=>{installWaited=true;drawDialog()},3000)}
$('#installDialog').addEventListener('close',()=>{dialogMode=''});
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-install]');if(!b)return;const a=b.dataset.install;
 if(a==='open'||a==='share')openDialog(a);
 else if(a==='close')$('#installDialog').close();
 else if(a==='later'){setPref('installNo',true);render()}
 else if(a==='prompt'&&!installEvent){manual=true;drawDialog()}
 else if(a==='prompt'){const ev=installEvent;installEvent=null;ev.prompt();const r=await ev.userChoice;installWaited=true;if(r.outcome==='accepted')$('#installDialog').close();drawDialog();render()}
});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e;drawDialog();if(state.view!=='home'||dialogMode)return;
 // 이 신호는 앱이 설치되지 않은 기기에서만 온다. 홈에 있으면 설치 창을 한 번 연다.
 if(ANDROID&&!promptShown&&!installNo())openDialog('open',true);else render()});
window.addEventListener('appinstalled',()=>{installEvent=null;appHere=true;if($('#installDialog').open)$('#installDialog').close();render();toast('설치했습니다. 홈 화면의 아이콘으로 여세요.')});
// 홈 화면 상단 안내: 휴대폰 웹에서만, 한 번 닫으면 다시 띄우지 않는다.
const homeBase=home;
home=function(){homeBase();if(WEB&&(IOS||ANDROID)&&!installed()&&!appHere&&!installNo())main.insertAdjacentHTML('afterbegin','<section class="notice installbar"><span>홈 화면에 설치하면 앱처럼 바로 열 수 있습니다.</span><div class="row"><button type="button" class="btn small primary" data-install="open">설치</button><button type="button" class="btn small" data-install="later">닫기</button></div></section>')};
// 설치 창을 바로 여는 경우
// - 안드로이드: 설치되지 않은 기기면 열 때마다. 설치 여부는 브라우저에 물어보고(getInstalledRelatedApps), 답이 없는 브라우저는 처음 한 번과 QR로 왔을 때만.
// - 카카오톡·네이버 앱 안에서는 설치할 수 없어 Chrome으로 넘긴다(접속당 한 번).
// - 아이폰: 설치 여부를 알 수 없어 처음 한 번과 QR로 왔을 때만.
async function autoInstall(){
 const u=new URLSearchParams(location.search);if(u.has('pcfile')){history.replaceState(history.state,'',location.pathname);openDialog('pc',true);return}
 const q=u.has('install'),fresh=!['reload','back_forward'].includes(performance.getEntriesByType?.('navigation')[0]?.type),qr=q||fresh&&/^https?:\/\/([\w-]+\.)*naver\.(com|me)\//.test(document.referrer);
 if(q)history.replaceState(history.state,'',location.pathname);
 if(installed()||!(IOS||ANDROID)&&!q)return;
 const first=!prefs().installSeen&&!installNo();let known=false;
 if(ANDROID&&!IN_APP&&navigator.getInstalledRelatedApps)try{appHere=(await navigator.getInstalledRelatedApps()).length>0;known=true}catch{}
 if(appHere){render();if(qr)toast('이미 설치되어 있습니다. 홈 화면의 위험물어봐 아이콘으로 여세요.');return}
 if(!(qr||first||fresh&&!installNo()&&(known||ANDROID&&IN_APP)))return;
 if(IOS||ANDROID)setPref('installSeen',true);if(!dialogMode)openDialog('open',true);
 // 다른 앱 속 브라우저는 이 주소를 못 열고 오류 화면을 띄울 수 있어, 되는 것이 알려진 두 앱만 자동으로 넘긴다.
 if(ANDROID&&/KAKAOTALK|NAVER\(/.test(UA))try{if(!sessionStorage.getItem('hazmat-chrome')){sessionStorage.setItem('hazmat-chrome','1');const move=()=>setTimeout(()=>{if(!$('#installDialog').open)return;window.chromeMove=(window.chromeMove||0)+1;location.href=CHROME},600);document.readyState==='complete'?move():addEventListener('load',move)}}catch{}
}
if(WEB)autoInstall();
render();

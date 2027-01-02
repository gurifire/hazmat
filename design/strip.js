/* 홈 상단 개정 소식 한 줄과 신구대비표 넘겨 보기.
   - 자리는 처음부터 잡아 두고 글자만 서서히 나타나게 해서, 누르려던 버튼이 밀리지 않는다.
   - 시행 전에는 닫는 단추 없이 계속 보인다. 시행일부터는 확인(×)하면 사라진다. 시행 후 90일이 지나면 나오지 않는다(변경 일정과 같은 기간). */
const MOVE_MS=700,moveMs=()=>reduction.matches?0:MOVE_MS,isPhone=()=>window.matchMedia('(max-width:720px)').matches;
let stripShown=false;
const stripPhase=(t=TODAY())=>t<ORDINANCE_DAY?'before':'after';
const stripDue=()=>state.view==='home'&&daysBetween(ORDINANCE_DAY,TODAY())<=SCHEDULE_DAYS&&(stripPhase()==='before'||prefs().ordNews!=='after');
function joinStrip(){const l=$('.strip');document.body.classList.toggle('strip-on',!!l&&!l.classList.contains('shut')&&window.scrollY<l.offsetHeight)}
function alignStrip(){for(const l of document.querySelectorAll('.strip')){const p=parseFloat(getComputedStyle(main).paddingLeft)+main.getBoundingClientRect().left-l.getBoundingClientRect().left;l.style.setProperty('--sl',p+'px');l.style.setProperty('--sr',Math.max(4,p-14)+'px')}}
function drawStrip(){
 const old=$('#ordNews'),ph=stripPhase();if(!stripDue()){old?.remove();joinStrip();return}if(old?.dataset.phase===ph)return;old?.remove();
 const n=daysBetween(TODAY(),ORDINANCE_DAY),day=kday(ORDINANCE_DAY),l=document.createElement('div'),enter=!stripShown&&!reduction.matches;
 l.id='ordNews';l.dataset.phase=ph;l.className='strip'+(enter?' hide ping':'');
 l.innerHTML='<div><button type="button" class="strip-go" data-strip="open" aria-label="경기도 위험물안전관리 조례 전부개정, '+day+' 시행. 신구대비표 보기"><i></i><b><span class="wide">경기도 위험물안전관리 </span>조례 전부개정</b><em>'+day+' 시행</em><u>'+(n>0?n+'일 남음':'시행 중')+'<span class="wide"> · 신구대비표 보기</span><span class="arrow" aria-hidden="true">›</span></u></button>'+(ph==='before'?'':'<button type="button" class="strip-x" data-strip="seen" aria-label="확인했음, 소식 닫기"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9"/></svg></button>')+'</div>';
 ($('#upNews')||main).before(l);alignStrip();joinStrip();stripShown=true;if(enter)setTimeout(()=>l.classList.remove('hide'),MOVE_MS*.45);
}
function closeStrip(){
 const l=$('#ordNews');setPref('ordNews',stripPhase());toast('확인했습니다. 개정 내역에서 다시 볼 수 있습니다.');if(!l)return;
 l.inert=true;l.classList.add('bye');setTimeout(()=>{l.classList.add('shut');joinStrip()},moveMs()*.35);setTimeout(()=>{l.remove();joinStrip()},moveMs()*1.4);
}
// 정한 시간 동안 천천히 내려간다. 사용자가 화면을 만지면 바로 멈춘다.
function glideTo(el,off,ms){
 const a=window.scrollY,t0=performance.now(),d=moveMs()&&(ms||moveMs()*1.4),b=Math.max(0,Math.min(document.documentElement.scrollHeight-window.innerHeight,a+el.getBoundingClientRect().top-off));
 if(!d){window.scrollTo({top:b,behavior:'instant'});return}
 let stop=false;const halt=()=>{stop=true},ev=['touchstart','wheel','keydown','pointerdown'];ev.forEach(e=>window.addEventListener(e,halt,{once:true,passive:true}));
 const step=t=>{const k=Math.max(0,Math.min(1,(t-t0)/d));if(!stop&&el.isConnected){window.scrollTo({top:a+(b-a)*(k<.5?2*k*k:1-2*(1-k)*(1-k)),behavior:'instant'});if(k<1){requestAnimationFrame(step);return}}ev.forEach(e=>window.removeEventListener(e,halt))};
 requestAnimationFrame(step);
}
function openOrdinanceCompare(){
 cmpState.i=Math.max(0,allCompares().findIndex(t=>t.id==='ord'));go('sources');
 setTimeout(()=>{const c=$('#lawCompare');if(!c||state.view!=='sources')return;const fixed=e=>['sticky','fixed'].includes(getComputedStyle(e).position)?e.offsetHeight:0;glideTo(c,16+(isPhone()?fixed(document.querySelector('.top')):fixed($('#sidebar'))));setTimeout(()=>c.classList.add('arrived'),moveMs()*.9)},moveMs()*.75);
}
// 휴대폰: 신구대비표에서 펼친 조의 변경 내용을 한 건씩 옆으로 넘긴다. PC는 종전·개정 2단 그대로.
function slideRows(d){
 if(!d.open||d.dataset.slide)return;const rows=[...d.querySelectorAll(':scope>.cmp-row')];if(rows.length<2)return;d.dataset.slide='1';
 const nav=document.createElement('div'),view=document.createElement('div'),track=document.createElement('div');nav.className='cmp-nav';view.className='cmp-view';track.className='cmp-track';
 nav.innerHTML='<button type="button" class="btn small">‹ 이전</button><span role="status"></span><button type="button" class="btn small">다음 ›</button>';rows[0].before(nav,view);view.append(track);track.append(...rows);
 const [prev,next]=nav.querySelectorAll('button'),count=nav.querySelector('span');let i=0,x0=null,y0=0,dx=0,side=false;
 const at=extra=>'translateX(calc('+(-i*100)+'% - '+(i*16-extra)+'px))';
 const paint=()=>{const phone=isPhone();track.style.transform=at(0);rows.forEach((r,n)=>{r.classList.toggle('on',n===i);r.inert=phone&&n!==i});view.style.height=rows[i].offsetHeight+'px';count.textContent=(i+1)+' / '+rows.length;prev.disabled=!i;next.disabled=i===rows.length-1};
 const move=n=>{i=Math.max(0,Math.min(rows.length-1,n));paint()};prev.onclick=()=>move(i-1);next.onclick=()=>move(i+1);
 view.addEventListener('pointerdown',e=>{if(!isPhone()||!e.isPrimary)return;x0=e.clientX;y0=e.clientY;dx=0;side=false});
 view.addEventListener('pointermove',e=>{if(x0===null)return;dx=e.clientX-x0;if(!side&&Math.abs(dx)>10&&Math.abs(dx)>Math.abs(e.clientY-y0)){side=true;track.classList.add('drag');try{view.setPointerCapture(e.pointerId)}catch(err){}}if(side)track.style.transform=at((!i&&dx>0)||(i===rows.length-1&&dx<0)?dx/3:dx)});
 const end=e=>{if(x0===null)return;x0=null;if(!side)return;track.classList.remove('drag');void track.offsetWidth;move(e.type==='pointerup'&&Math.abs(dx)>50?i+(dx<0?1:-1):i)};
 view.addEventListener('pointerup',end);view.addEventListener('pointercancel',end);
 if(window.ResizeObserver)new ResizeObserver(paint).observe(d);paint();
}
document.addEventListener('toggle',e=>{if(e.target.matches?.('.cmp-art'))slideRows(e.target)},true);
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-strip]');if(!b)return;if(b.dataset.strip==='open')openOrdinanceCompare();else closeStrip()});
window.addEventListener('scroll',joinStrip,{passive:true});window.addEventListener('resize',alignStrip);
const stripRender=render;
render=function(){stripRender();drawStrip()};
drawStrip();

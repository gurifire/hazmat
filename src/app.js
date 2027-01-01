'use strict';
const $=s=>document.querySelector(s), main=$('#main');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const TODAY=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const REF_DATE='2026-12-23', REV='2027-02-17';
const validDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!isNaN(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
const dayAdd=(s,n)=>validDate(s)&&Number.isInteger(n)&&Math.abs(n)<=100000?new Date(Date.parse(s+'T00:00:00Z')+n*864e5).toISOString().slice(0,10):'';
const daysBetween=(a,b)=>validDate(a)&&validDate(b)?Math.round((Date.parse(b)-Date.parse(a))/864e5):null;
const state={guide:{tab:'duty',flow:'work',work:'',br:0,facility:'',q:''},lawFind:{q:'',kind:'',max:20},cases:[],active:null,view:'home',caseFilter:'all',step:0,filter:'',group:'전체',tools:'deadline',toolValues:{},standalone:{id:'standalone',materials:[],samePlace:'',checks:{}},lawLatest:{},dirty:false};
const blankCalc=()=>({id:'standalone',materials:[],samePlace:'',checks:{}});
const T=id=>TASKS.find(t=>t.id===id);
const material=id=>MATERIALS.find(m=>m.id===id);
const active=()=>state.cases.find(c=>c.id===state.active);
const calcContext=()=>state.view==='case'?(active()||state.standalone):state.standalone;
const UID=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36);
const statusName={ok:'확인 완료',fix:'보완 필요',na:'해당 없음',unknown:'다시 확인',none:'미확인'};
const siteName={...statusName,ok:'적합',fix:'부적합',unknown:'다시 확인'},illegalName={...siteName,ok:'확인함',fix:'위반'},stName=(c,k)=>(isIllegal(c)?illegalName:isSite(c)?siteName:statusName)[k];
const stateCls={ok:'good',fix:'bad',na:'',unknown:'warn',none:''};
const NAV=[['home','⌂','업무 홈'],['tasks','▤','업무 유형'],['calc','∑','지정수량·법정대상'],['case','✓','건별 검토'],['tools','◷','기한·전문 계산'],['sources','≡','법령·검증 자료']];
function toast(s){const t=$('#toast');t.textContent=s;t.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>t.style.display='none',4200)}
// 자동 저장: 이 기기 브라우저(localStorage)에만 저장하고 외부로 보내지 않는다.
const STORE='hazmat-review:v1:records',PREFS='hazmat-review:v1:prefs';
let saveTimer=0,storeFailed=false;
const snapshot=()=>({format:'hazmat-workspace',version:VERSION,cases:state.cases,standalone:state.standalone});
function saveNow(){clearTimeout(saveTimer);try{localStorage.setItem(STORE,JSON.stringify(snapshot()));state.dirty=false;storeFailed=false}catch{if(!storeFailed)toast('이 브라우저에 자동 저장할 수 없습니다. 닫기 전에 결과 화면에서 인쇄하거나 엑셀로 받으세요.');storeFailed=true}syncStore()}
function syncStore(){const e=$('#storeStatus');if(e)e.textContent=storeFailed?'저장 안 됨':'이 기기에 자동 저장'}
function loadStore(){let raw=null;try{raw=localStorage.getItem(STORE);if(!raw)return;const old=JSON.parse(raw),d=parseBackup(old),gone=old.cases.length-d.cases.length;state.cases=d.cases;state.standalone=d.standalone;if(gone){localStorage.setItem(STORE+':removed',raw);toast('없앤 업무(소량위험물)의 검토 기록 '+gone+'건은 목록에서 뺐습니다.');mark()}if(!active())state.active=null}catch(e){if(raw)try{localStorage.setItem(STORE+':damaged',raw)}catch{}toast('저장된 기록을 읽지 못했습니다. 백업 파일로 복원하세요.')}}
function prefs(){try{const v=JSON.parse(localStorage.getItem(PREFS)||'{}');return v&&typeof v==='object'?v:{}}catch{return {}}}
function setPref(k,v){try{localStorage.setItem(PREFS,JSON.stringify({...prefs(),[k]:v}))}catch{}}
function mark(){state.dirty=true;clearTimeout(saveTimer);saveTimer=setTimeout(saveNow,300)}
function makeCase(task){return {id:UID(),task,...(task==='inspection'?{inspectV:2}:{}),label:'검토 '+String(state.cases.length+1).padStart(2,'0'),basis:TODAY(),facility:'',manualRatio:'',liquid:'',buried:'',gen:'',siteIV:'',cond:{},permitMode:'permitted',start:'',period:'',extension:'',previousDate:'',previousQty:'',exception:'',facts:'',minorPlace:'',minorWork:'',minorTank:'',minorBuilt:'',minorOther:'',samePlace:'',materials:[],checks:{},eventType:TASK_EVENT[task]||'',eventDate:'',midnight:'no',procId:defaultProc(task),receipt:'',actualDays:'',manualDays:'',manualRef:'',adjust:'',holidays:'',notes:'',disposition:'',violation:'',degree:'',due:'',status:'진행 중',created:TODAY()}}
function newCase(task,from=null){if(!T(task))return;const c=makeCase(task);if(from)copyDutyContext(from,c);state.cases.push(c);state.active=c.id;state.step=from&&T(task).facility&&!isTemp(c)&&c.task!=='quantity'?1:0;mark();go('case')}
function selectCase(id){if(!state.cases.some(c=>c.id===id))return;state.active=id;state.step=0;go('case')}
// 메뉴를 누르면 마지막에 보던 자리가 아니라 그 메뉴의 첫 화면을 연다. 보던 자리는 뒤로가기로 돌아간다.
function menuHome(v){const g=state.guide;if(v==='guide')Object.assign(g,{tab:'duty',flow:'work',work:'',last:'',situ:'',br:0,facility:''});if(v==='forms')g.q=''}
function go(view){if(view==='facility')view='calc';state.view=view;$('#sidebar').classList.remove('open');render();window.scrollTo({top:0,behavior:'instant'})}
function head(title,sub='',action=''){return '<div class="pagehead"><div><h1>'+esc(title)+'</h1>'+(sub?'<p>'+esc(sub)+'</p>':'')+'</div>'+action+'</div>'}
function button(label,action,cls='',attr=''){return '<button type="button" class="btn '+cls+'" data-action="'+esc(action)+'" '+attr+'>'+esc(label)+'</button>'}
function note(s,cls=''){return '<div class="notice '+cls+'">'+esc(s)+'</div>'}
function badge(text,cls=''){return '<span class="tag '+cls+'">'+esc(text)+'</span>'}
// Deep links: compound article/annex references are split into separate destinations.
// Paragraphs and subitems are retained in the link label; the containing article opens.
function refParts(raw){
 let v=String(raw||'').trim();
 if(v.startsWith('부칙'))return [v];
 const out=[];
 let matches=v.matchAll(/(?:제([\d·~]+)조(?:의\d+)?(?:제[\d·~]+항)?(?:제[\d·~]+호)?|별표\s*([\d·~]+)(?:의\d+)?(?:\s*[ⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩ]+(?:의\d)?)?(?:\s*제[\d·~]+호)?(?:[가-하](?:·[가-하])*목)?)/g);
 for(const m of matches){let n=m[1]||m[2];if(/[·~]/.test(n)){for(const x of n.split('·')){const [a,b]=x.split('~').map(Number);if(!Number.isInteger(a)||a<1)continue;for(let i=a;i<=(b||a)&&i<a+80;i++)out.push(m[1]?'제'+i+'조':'별표 '+i)}}else out.push(m[0]);}
 if(v.includes('부칙')&&!out.some(x=>x.startsWith('부칙')))out.push('부칙');
 return out.length?out:[v];
}
// 파일·복사용 근거: 'R:별표 13' → '규칙 별표 13'
const refText=ref=>String(ref||'').split(';').filter(Boolean).map(v=>{const [k,...q]=v.split(':');return LAW[k]?(LAW_SHORT[k]||LAW[k].name)+' '+q.join(':'):v}).join(', ');
async function copyText(t){
 let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch(e){const a=document.createElement('textarea');a.value=t;a.style.position='fixed';a.style.opacity='0';document.body.append(a);a.select();try{ok=document.execCommand('copy')}catch(e){}a.remove()}
 toast(ok?'복사했습니다. 붙여 넣어 쓰세요.':'복사하지 못했습니다. 문장을 길게 눌러 직접 복사하세요.');
}
function lawLink(key,part){
 const law=LAW[key];if(!law)return '';
 if(['O','N','P'].includes(key))return law.url; // 조례·훈령은 공식 조문 단위 주소가 없다. 조문은 앱 안에서 보여 주고(lawText), 이 주소는 전문 보기에 쓴다
 const art=part.match(/^제\d+조(?:의\d+)?/),annex=part.match(/^별표\s*(\d+(?:의\d+)?)/);
 if(annex)return annexUrl(key,'별표',annex[1]);
 if(art)return law.url+'/'+art[0];
 return part.startsWith('부칙')?law.url+'/부칙':law.url;
}
function directLink(label,url,full=''){return '<a class="ref"'+(full?' aria-label="'+esc(full)+'"':'')+' target="_blank" rel="noopener noreferrer" href="'+esc(url)+'"><span class="ref-label">'+esc(label)+'</span><span class="ref-arrow" aria-hidden="true">↗</span></a>'}
// 국가법령정보센터의 약칭이 있으면 약칭(위험물관리법, 민원처리법), 없으면 법령 이름을 그대로 쓴다.
const LAW_SHORT={L:'위험물관리법',E:'위험물관리법 시행령',R:'위험물관리법 시행규칙',O:'경기도 위험물안전관리 조례(종전)',N:'경기도 위험물안전관리 조례(개정)',P:'위험물 예방행정 처리규정',Q:'질서위반행위규제법',QE:'질서위반행위규제법 시행령',M:'민원처리법',ME:'민원처리법 시행령',B:'행정기본법',C:'민법'};
// 조문과 별표는 눌렀을 때 앱 안에서 해당 부분을 바로 연다. 앱에 글이 없는 것만 국가법령정보센터로 보낸다.
const textPart=(key,part)=>part.startsWith('부칙')?LAW_TEXT[key]?.['부칙']?'부칙':'':LAW_TEXT[key]?.[lawPart(part)]?lawPart(part):'';
const inApp=(key,part)=>!!textPart(key,part)||!!LAW_MORE[key]?.[lawPart(part)];
// 법령 창의 머리: 오른쪽에 원문 보기와 닫기
const lawHead=(name,title,spot,url)=>'<header class="lawhead"><p class="lawtext-name">'+esc(name)+'</p><div class="lawhead-act"><a class="btn small" target="_blank" rel="noopener noreferrer" href="'+esc(url)+'" aria-label="국가법령정보센터 원문 보기">원문 보기 ↗</a><button type="button" class="btn small" data-action="law-text-close">닫기</button></div><div class="lawhead-t"><h2>'+esc(title)+'</h2>'+(spot?'<p class="lawspot">'+esc(spot)+'</p>':'')+'</div></header>';
function refLink(key,part){const label=(LAW_SHORT[key]||LAW[key].name)+' '+part;return inApp(key,part)?'<button type="button" class="ref ref-in" aria-label="'+esc(label)+'" data-action="law-text" data-law="'+key+'" data-part="'+esc(part)+'"><span class="ref-label">'+esc(part)+'</span></button>':directLink(part,lawLink(key,part),label)}
// 설명 글을 알아보기 쉽게 나눈다. 「이름: 내용」은 제목과 내용으로, 「1차 … / 2차 …」는 표로, 길게 나열한 것은 목록으로, 문장은 줄마다 나눈다. on은 표에서 이 건에 해당하는 줄.
function richBody(v,on=''){
 const alt=v.split(' / ');
 if(alt.length>1){const rows=alt.map(x=>x.match(/^(.+?) ((?:경고|사용정지|업무정지|허가취소|지정취소|등록취소|[\d,]+만원).*)$/));if(rows.every(Boolean))return '<table class="rl-t"><tbody>'+rows.map(r=>'<tr'+(on&&r[1]===on?' class="on"':'')+'><th scope="row">'+esc(r[1])+'</th><td>'+esc(r[2])+'</td></tr>').join('')+'</tbody></table>';return '<ul class="rl-l">'+alt.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>'}
 const num=v.split(/ ?(?=[①②③④⑤⑥] )/);if(num.length>2||num.length===2&&/^①/.test(num[0]))return num.map(x=>'<span>'+esc(x)+'</span>').join('');
 const many=splitTop(v);if(many.length>3&&!/\. /.test(v)&&many.every(x=>x.length<42))return '<ul class="rl-l">'+many.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>';
 return v.split(/(?<=[가-힣)\]ⅠⅡⅢ])\. (?=\S)/).map(x=>'<span>'+esc(x)+'</span>').join('');
}
function richLine(s,on=''){
 const m=s.match(/^(모름 · .+?에 해당하면): (.+)$/)||s.match(/^((?:(?!\. |: ).){2,46}): (.+)$/);
 return m?'<div class="rl"><b>'+esc(m[1])+'</b><div>'+richBody(m[2],on)+'</div></div>':'<div class="rl"><div>'+richBody(s,on)+'</div></div>';
}
// 기준 설명. 특례 줄은 위 내용과 구분되게 따로 띄운다.
function hintHTML(h,cls='check-hint'){
 if(!h)return '';const L=h.split('\n'),x=L.at(-1).startsWith(EXEMPT)?L.pop():'',i=x.indexOf(': ');
 return (L.length?'<div class="'+cls+'">'+L.map(l=>richLine(l)).join('')+'</div>':'')+(x?'<p class="exempt-note"><b>'+esc(x.slice(0,i))+'</b><span>'+esc(x.slice(i+2))+'</span></p>':'');
}
// 근거는 법령마다 이름을 한 번 적고 조문을 이어 적는다. 예: 위험물관리법 제12조 제29조
function refs(ref){const seen=new Set(),by=new Map();String(ref||'').split(';').filter(Boolean).forEach(v=>{const [key,...rest]=v.split(':');if(!LAW[key]){by.set(v,esc(v));return}for(const part of refParts(rest.join(':'))){if(seen.has(key+part))continue;seen.add(key+part);by.set(key,(by.get(key)||'')+refLink(key,part)+lawMark(key,part))}});return [...by].map(([k,h])=>LAW[k]?'<span class="ref-g"><span class="ref-law">'+esc(LAW_SHORT[k]||LAW[k].name)+'</span>'+h+'</span>':h).join('')}
// 근거에 적힌 항·호. 예: '제12조제3호의2' → 호 '3의2', '제16조제1·2항' → 항 1, 2
function lawSpot(part){const list=(x,u)=>(x||'').split('·').filter(Boolean).flatMap(v=>{const [a,b]=v.split('~').map(Number);return Array.from({length:(b||a)-a+1},(_,i)=>String(a+i))}),h=part.match(/제([\d·~]+)항/),o=part.match(/제([\d·~]+)호(의\d+)?/);return {hang:list(h?.[1]),ho:o?.[2]?[o[1]+o[2]]:list(o?.[1])}}
// 별표 안의 위치. '별표 4 Ⅳ제6호' → {sec:'Ⅳ', ho:['6'], mok:[]}
function annexSpot(part){const m=part.match(/^별표\s*\d+(?:의\d+)?\s*([ⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩ]+(?:의\d)?)?/);return {sec:m?.[1]||'',ho:lawSpot(part).ho,mok:(part.match(/([가-하](?:·[가-하])*)목$/)?.[1]||'').split('·').filter(Boolean)}}
function lawTextHTML(key,part){
 const p=textPart(key,part),law=LAW[key],[title,...lines]=LAW_TEXT[key][p].split('\n'),spot=lawSpot(part.replace(p,'')),old=changesOf(key,p).filter(x=>x.ef<=TODAY()&&x.kind!=='wording');
 let hang='',ho='',on=false,art='';const want=p==='부칙'&&part.match(/제(\d+)조/)?.[1];const body=lines.map(l=>{
  const c='①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮'.indexOf(l[0]),m=l.match(/^(\d+(?:의\d+)?)\. ?/);let cls='hang';
  if(c>=0){hang=String(c+1);ho=''}else if(m){ho=m[1];cls='ho'}else if(/^[가-힣]\. ?/.test(l))cls='mok';else if(/^\d+\)/.test(l))cls='mok deep';else if(hang||ho)cls=ho?'ho':'hang';
  if(p==='부칙')art=l.match(/^제(\d+)조/)?.[1]||art;
  const hit=p==='부칙'?want&&art===want:(spot.hang.length||spot.ho.length)&&(!spot.hang.length||spot.hang.includes(hang))&&(!spot.ho.length||spot.ho.includes(ho));
  // 해당 항·호는 줄마다 나누지 않고 이어진 한 덩어리로 묶는다.
  const edge=!!hit===on?'':hit?'<div class="hit">':'</div>';on=!!hit;
  return edge+'<p class="'+cls+'">'+esc(l.replace(/^\(표\) /,'▪ '))+'</p>'}).join('')+(on?'</div>':'');
 return lawHead(law.name,title,part!==p?part.replace(p,'').trim():'',lawLink(key,p))+'<div class="lawtext" id="lawScroll" tabindex="0">'+(old.length?note('이 조문은 '+kday(old[0].ef)+'에 개정되었습니다. 아래는 개정 전 내용이니 국가법령정보센터에서 확인하세요.','warn'):'')+body+'<p class="muted">'+esc((law.fixed?'2024. 3. 20. 시행본':kday(law.date)+' 시행본')+' 기준')+'</p></div>';
}
// 항·호로 건너뛰지 않고 항상 조문의 처음부터 연다. 해당 항·호는 색으로만 표시한다.
function openLawText(key,part,near=''){
 // 개정되어 시행 중인 조문과 법령 찾기에만 글이 있는 별표는 그 글에서 해당 부분을 연다.
 const p=lawPart(part);if(!textPart(key,part)||textsNow(key).some(x=>p in x.parts)){if(lfBuild().some(r=>r.k===key&&r.p===p))openLawPart(key,part,near);else window.open(lawLink(key,part),'_blank','noopener');return}
 const d=$('#lawDialog');$('#lawBody').innerHTML=lawTextHTML(key,part);if(!d.open)d.showModal();const box=$('#lawScroll'),hit=box.querySelector('.hit');
 // 해당 항·호가 첫 화면에 다 보이면 조문 처음부터, 아니면 그 위치로 연다. 별표는 길어서 항상 그 위치로 연다.
 box.scrollTop=hit&&(part.startsWith('별표')||hit.offsetTop+hit.offsetHeight>box.clientHeight)?hit.offsetTop-8:0;box.focus({preventScroll:true})}

function field(key,label,value='',type='text',attrs=''){return '<label class="field">'+esc(label)+'<input type="'+type+'" data-field="'+esc(key)+'" value="'+esc(value)+'" '+attrs+'></label>'}
// 접수 일시. 기기 기본 시각 창은 오전·오후로 나올 수 있어 날짜와 00~23시, 분을 따로 고른다.
function dtParts(v){return validReceipt(v)?[receiptDay(v),v.slice(11,13).replace('24','00'),v.slice(14,16)]:['','','00']}
function dtJoin(d,h,m){return validDate(d)&&h&&m?d+'T'+h+':'+m:''}
function dtField(label,attr,value){
 const [d,h,m]=dtParts(value),opt=(from,to,cur,u)=>Array.from({length:to-from+1},(_,i)=>String(i+from).padStart(2,'0')).map(x=>'<option value="'+x+'"'+(x===cur?' selected':'')+'>'+x+u+'</option>').join('');
 return '<div class="dt-field wide" role="group" aria-label="'+esc(label)+'"><span>'+esc(label)+'</span><div class="dt-row"><input type="date" data-dt="d" aria-label="접수 날짜" value="'+d+'"><select data-dt="h" aria-label="접수 시 (00~23시)"><option value="">시</option>'+opt(0,23,h,'시')+'</select><select data-dt="m" aria-label="접수 분">'+opt(0,59,m,'분')+'</select></div><input type="hidden" '+attr+' value="'+esc(value||'')+'"></div>';
}
document.addEventListener('change',e=>{
 const k=e.target.dataset?.dt;if(!k)return;const box=e.target.closest('.dt-field'),out=box.querySelector('input[type=hidden]'),v=dtJoin(...['d','h','m'].map(x=>box.querySelector('[data-dt='+x+']').value));
 if(v===out.value)return;out.value=v;for(const t of ['input','change'])out.dispatchEvent(new Event(t,{bubbles:true}));
 if(!box.isConnected)$('[data-dt='+k+']')?.focus();
});
function select(key,label,value,options){return '<label class="field">'+esc(label)+'<select data-field="'+esc(key)+'"><option value="">선택하세요</option>'+options.map(o=>{const a=Array.isArray(o)?o:[o,o];return '<option value="'+esc(a[0])+'" '+(a[0]===value?'selected':'')+'>'+esc(a[1])+'</option>'}).join('')+'</select></label>'}
function area(key,label,value,placeholder=''){return '<label class="field wide">'+esc(label)+'<textarea data-field="'+esc(key)+'" maxlength="1000" placeholder="'+esc(placeholder)+'">'+esc(value)+'</textarea></label>'}
const isTemp=c=>c.task==='temporary';
function era(c){return !validDate(c.basis)?'미정':c.basis<REV?'종전':'개정'}
function periodEnd(c){const n=Number(c.period);return validDate(c.start)&&/^\d{1,3}$/.test(String(c.period))&&Number.isInteger(n)&&n>=1&&n<=val('temp',lawDate(c))?dayAdd(c.start,n-1):''}
const LAW_ASOF=()=>'법령 개정 여부를 '+kday(LAW_DATA.checkedAt||REF_DATE)+'에 확인했습니다. 바뀐 내용은 "개정 내역"에서 보세요.';
function dateMessage(c){if(validDate(c.basis)&&LAW_DATA.changes.some(x=>x.ef<=c.basis))return '기준일에 시행 중인 개정 기준으로 판정합니다. 개정 확인 항목을 살펴보세요.';if(!validDate(c.basis))return '적용 기준일 미입력';if(c.basis<'2026-07-01')return '이 앱에는 2026. 7. 1. 이후 법령만 있습니다. 그 전 기준일은 국가법령정보센터에서 당시 법령을 확인하세요.';if(c.basis>=REV)return (isTemp(c)||isMinor(c)?'2027. 2. 17. 시행 개정 조례를 적용합니다. 그 전에 승인·신청했거나 설치한 건은 조례 부칙을 확인하세요. ':'')+LAW_ASOF();if(c.basis>REF_DATE)return LAW_ASOF();return '기준일에 시행 중인 법령으로 판정합니다. 개정 전에 허가받은 시설은 부칙의 경과조치도 확인하세요.'}
function legalRefs(c,t){if(isMinor(c)||isSmall(c))return (isSmall(c)?'L:제22조;':'')+'L:제4조;'+(era(c)==='개정'?'N:제2조·제3조':'O:제2조·제3조');if(isTemp(c)){const v=era(c)==='종전'?'O':era(c)==='개정'?'N':'',x=f(c.facility);return !v?'L:제5조제2항':'L:제5조제2항;'+v+':'+(v==='O'?'제11조':'제10조')+(x?';R:별표 '+x.annex:'')}if(c.task==='enforce'&&penaltyResult(c))return penaltyResult(c).V.ref;if(isIllegal(c))return 'L:제5조제1항·제6조제1항·제22조·제24조;L:제34조의2;L:제34조의3';if(c.task==='inspection'&&c.permitMode==='temp')return (t?.ref||'')+';'+(era(c)==='개정'?'N:제10조':'O:제11조')+(f(c.facility)?';R:별표 '+f(c.facility).annex:'');return t?.ref||''}
// 모든 수량은 입력 문자열을 유리수로 연산. 반올림은 표시 전용.
function gcd(a,b){while(b){[a,b]=[b,a%b]}return a||1n}
function frac(n,d){const g=gcd(n,d);return {n:n/g,d:d/g}}
function dec(raw){const s=String(raw).trim();if(!/^(?:\d{1,12}(?:\.\d{0,6})?|\.\d{1,6})$/.test(s))return null;const [a,b='']=s.split('.');return frac(BigInt((a||'0')+b),10n**BigInt(b.length))}
function add(a,b){return frac(a.n*b.d+b.n*a.d,a.d*b.d)}
function cmp(a,b){const v=a.n*b.d-b.n*a.d;return v<0n?-1:v>0n?1:0}
function integer(n){return {n:BigInt(n),d:1n}}
function fmt(a,p=6){const k=10n**BigInt(p),q=a.n*k/a.d,rem=a.n*k%a.d;const v=q+(rem*2n>=a.d?1n:0n);const n=v/k,t=(v%k).toString().padStart(p,'0').replace(/0+$/,'');const s=n.toString()+(t?'.'+t:'');return s==='0'&&a.n>0n?'0.000001 미만':s}
// 품목이 하나면 보관 장소를 묻지 않고 그대로 계산한다.
const placeOf=c=>(c.materials?.length||0)<2?'yes':c.samePlace;
function ratio(c){if(!c||!Array.isArray(c.materials)||!c.materials.length)return {ok:false,err:'위험물 품목을 추가하세요.'};if(placeOf(c)!=='yes')return {ok:false,err:c.samePlace==='no'?'다른 장소에 따로 보관하는 위험물은 합산하지 않습니다. 장소마다 품목을 나눠 따로 계산하세요.':'보관 장소를 선택하세요. 같은 장소에 보관하면 배수를 합산합니다.'};let total=integer(0),items=[];for(const r of c.materials){const m=material(r.mid);if(!m)return {ok:false,err:'품명을 선택하세요.'};const op=matOptions(m,lawDate(c)),d=op.length===1&&knownMat(m,Number(r.d))?op[0]:Number(r.d);if(!op.includes(d))return {ok:false,err:'법정 지정수량 후보를 선택하세요.'};if(m.options.length>1&&!r.confirm)return {ok:false,err:'복수 지정수량 품목은 성상·시험근거 확인을 체크하세요.'};const q=dec(r.q);if(!q)return {ok:false,err:'수량을 0 이상, 정수 12자리·소수 6자리 이내로 입력하세요.'};const v=frac(q.n,q.d*BigInt(d));total=add(total,v);items.push({m,q:r.q,d,v,pack:packText(r,m.units)})}return{ok:true,total,items}}
function prettyNumber(s){return String(s).replace(/^\d+(?=\.|$)/,v=>v.replace(/\B(?=(\d{3})+(?!\d))/g,","))}
function ratioLabel(r){if(!r.ok)return '—';const s=fmt(r.total),c=cmp(r.total,integer(1));return s==='1'&&c!==0?(c<0?'1 미만 (≈1)':'1 초과 (≈1)'):s}
function classification(r){if(!r.ok)return r.err;if(cmp(r.total,integer(0))===0)return '입력 합계 0 · 위험물 저장·취급 사실 별도 확인';if(cmp(r.total,integer(1))>=0)return '지정수량 이상 · 허가 또는 법정 예외·임시승인 검토';return '지정수량 미만 · 제조소등 허가 대상 아님 (저장·취급 기준은 경기도 조례 적용)'}
// 조건이 바뀌면 항목마다 자동으로 다시 판정한다. 확인할 때의 기준(시설·설명·근거)을 sig로 적어 두고 비교한다.
// - 기준이 그대로면 확인을 유지하고, 해당하지 않게 된 항목은 목록에서 빠진다. 실측값이 있으면 새 기준으로 적합·부적합을 정한다.
// - 기준이 달라진 항목만 확인을 풀고(was에 남김), 조건을 되돌려 기준이 같아지면 확인도 되돌린다.
function checkSig(c,a){let h=2166136261;for(const ch of [a.gid==='task'?'':c.facility,c.permitMode,c.minorPlace,c.disposition,c.violation,a.hint,a.ref,/품명|수량|배수|품목/.test(a.title)?(c.materials||[]).map(m=>[m.mid,m.d,m.q]).join()+c.manualRatio:''].join('|')){h^=ch.codePointAt(0);h=Math.imul(h,16777619)}return (h>>>0).toString(36)}
// 확인할 때의 법령: 근거 법령의 시행본 날짜와, 그 조문에 이미 반영된 개정. 예: R2026-07-01|R제28조@2027-03-01
function lawMark0(c,a){const D=lawDate(c),K=new Set(),X=new Set();for(const v of String(a.ref||'').split(';')){const [k,...q]=v.split(':');if(!LAW[k]||LAW[k].fixed)continue;K.add(k+LAW[k].date);for(const p of refParts(q.join(':')))for(const x of changesOf(k,lawPart(p)))if(x.ef<=D&&x.kind!=='wording')X.add(k+x.part+'@'+x.ef)}return [...K,...X].join('|')}
function stampChecks(c){if(!c?.checks||!T(c.task))return;let L=null;for(const [id,v] of Object.entries(c.checks))if(['ok','na'].includes(v.status)&&(!v.sig||v.law===undefined)){L||=new Map(allItems(c).map(a=>[a.id,a]));const a=L.get(id);if(a){v.sig||=checkSig(c,a);v.law=lawMark0(c,a)}}}
// 확인한 뒤에 그 근거 조문이 개정되어 시행되면 그 항목만 확인을 푼다(실측값은 새 기준으로 판정). 끝낸 검토 기록은 그대로 둔다.
// 앱의 설명 문구만 바뀐 것은 개정이 아니므로 확인을 유지하고 표시만 새로 맞춘다.
function lawRecheck(){
 let n=0;for(const c of state.cases){if(c.status==='검토 기록 완료'||!T(c.task))continue;let L=null;
  for(const [id,v] of Object.entries(c.checks)){if(!['ok','na','fix'].includes(v.status)||v.law===undefined)continue;L||=new Map(allItems(c).map(a=>[a.id,a]));const a=L.get(id);if(!a)continue;
   const s=checkSig(c,a),now=lawMark0(c,a);if(v.law===now&&v.sig===s)continue;
   const old=v.law.split('|'),base=Object.fromEntries(old.filter(x=>!x.includes('@')).map(x=>[x.slice(0,-10),x.slice(-10)])),next=now.split('|');
   const hit=next.some(x=>x.includes('@')&&!old.includes(x))||v.sig!==s&&next.some(x=>!x.includes('@')&&base[x.slice(0,-10)]<x.slice(-10));
   const r=a.ms&&v.value?measure(a.ms,v.value):null;
   if(hit&&r&&r.ok!==null)v.status=r.ok?'ok':'fix';
   else if(hit&&v.status!=='fix'){v.was={status:v.status,sig:v.sig,law:1};v.status='none';delete v.sig;delete v.law;n++;continue}
   v.sig=s;v.law=now}
 }
 if(n){mark();toast('법령이 개정되어 확인한 항목 '+n+'건을 미확인으로 바꿨습니다. 메모는 그대로입니다.')}return n}
function resetChecks(c){if(c.id!=='standalone'){
 c.status='진행 중';let open=0,judged=0;const L=new Map(Object.keys(c.checks).length?allItems(c).map(a=>[a.id,a]):[]);
 for(const [id,v] of Object.entries(c.checks)){const a=L.get(id);if(!a)continue;const s=checkSig(c,a),r=a.ms&&v.value?measure(a.ms,v.value):null;
  if(r&&r.ok!==null){const st=r.ok?'ok':'fix';if(v.status!==st){v.status=st;judged++}v.sig=s;v.law=lawMark0(c,a);delete v.was}
  else if(['ok','na'].includes(v.status)){if(v.sig!==s){if(v.sig)v.was={status:v.status,sig:v.sig};v.status='none';delete v.sig;delete v.law;open++}}
  else if(v.status==='none'&&v.was?.sig===s&&!v.was.law){v.status=v.was.status;v.sig=s;v.law=lawMark0(c,a);delete v.was}}
 if(open||judged)toast([open?'기준이 달라진 '+open+'건만 확인을 풀었습니다.':'',judged?'실측 '+judged+'건은 새 기준으로 판정했습니다.':'','나머지 확인과 메모는 그대로입니다.'].filter(Boolean).join(' '))}mark()}
const againNote=ch=>ch.was&&(ch.status||'none')==='none'?'<p class="site-again">'+(ch.was.law?'법령이 개정되었습니다. 새 기준으로 확인하세요.':'조건이 바뀌어 기준이 달라진 항목입니다.')+'</p>':'';
function syncTiming(c){if(c.id==='standalone')return;if(c.eventType&&!eligibleEvents(c).includes(c.eventType)){c.eventDate='';c.eventType=''}if(c.procId&&!caseProcessOptions(c).some(p=>p.id===c.procId)){c.procId='';c.adjust='';c.manualDays='';c.actualDays='';c.manualRef=''}}
function setField(c,k,v){if(c[k]===v)return;c[k]=v;if(k==='facility'){c.eventDate='';c.gen='';c.buried='';c.liquid='';c.siteIV='';c.manualRatio='';c.cond={};if(['install','change'].includes(c.task))c.procId=defaultProc(c.task,v)}if(k==='disposition'){c.violation='';c.degree='';c.due=''}if(k==='violation'){c.degree='';c.due=''}if(k==='basis'&&c.violation&&!violationsFor(c).some(x=>x.k===c.violation)){c.violation='';c.degree=''}if(k==='permitMode'&&(['none','minor'].includes(v)||v==='temp'&&!TEMP_TYPES.includes(c.facility))){c.facility='';c.gen='';c.buried='';c.liquid='';c.siteIV='';c.manualRatio='';c.cond={};}if(k==='eventType')c.eventDate='';if(k==='procId'){c.adjust='';c.manualDays='';c.actualDays='';c.manualRef=''}if(['facility','manualRatio','liquid','buried','gen','siteIV','permitMode','samePlace'].includes(k))syncTiming(c);if(['basis','facility','start','period','extension','exception','samePlace','manualRatio','liquid','buried','gen','siteIV','permitMode','disposition','violation','degree','minorPlace','minorTank','minorBuilt'].includes(k))resetChecks(c);else {c.status='진행 중';mark()}}
function facilityOptions(c){return (isTemp(c)||c.permitMode==='temp'?FACILITIES.filter(x=>TEMP_TYPES.includes(x.id)):FACILITIES).map(x=>[x.id,x.name+((isTemp(c)||c.permitMode==='temp')&&x.id==='7'?' (컨테이너식 확인)':'')])}
function progress(c){const list=checklist(c);let done=0,fix=0,unknown=0,naNoReason=0;for(const a of list){const r=c.checks[a.id];if(r?.status==='ok')done++;if(r?.status==='na'){if(isSite(c)||r.note?.trim())done++;else naNoReason++}if(r?.status==='fix'){fix++;if(isSite(c))done++}if(r?.status==='unknown')unknown++}return {total:list.length,done,fix,unknown,naNoReason,pct:list.length?Math.round(done/list.length*100):0}}
function blockers(c){const t=T(c.task),p=progress(c),a=[];if(!validDate(c.basis))a.push('적용 기준일을 확인하세요.');if(t.facility&&!isIllegal(c)&&!isSmall(c)&&(!c.facility||!facilityOptions(c).some(x=>x[0]===c.facility)))a.push('해당 업무에 맞는 제조소등 또는 저장시설 유형을 선택하세요.');if(c.task==='enforce'&&!penaltyResult(c)?.ok)a.push('처분 종류, 위반사항과 차수(또는 신고 상태)를 선택하세요.');if(isMinor(c)||isSmall(c))a.push(...minorBlockers(c));if(isTemp(c)){const e=periodEnd(c);if(!e)a.push('시작일과 1~'+val('temp',lawDate(c))+'일의 기간을 확인하세요.');if(!ratio(c).ok)a.push('유효한 지정수량 합산 결과가 필요합니다.');else if(cmp(ratio(c).total,integer(1))<0)a.push('지정수량 이상 임시승인인지 별도 판단이 필요합니다.')}
if(p.done!==p.total)a.push('미확인·보완·추가확인 또는 사유 없는 해당 없음 항목이 남아 있습니다.');return a}
function resultSummary(c){const r=ratio(c),p=progress(c),t=T(c.task),bl=blockers(c);return {r,p,t,bl}}
function renderNav(){const names=Object.fromEntries(NAV.map(x=>[x[0],x[2]]));$('#crumb').textContent=names[state.view]||(state.view==='cases'?'검토 기록':'검토 결과');$('#nav').innerHTML=NAV.map(([k,u,t])=>'<button type="button" class="'+((state.view===k||(k==='case'&&['cases','report'].includes(state.view)))?'active':'')+'" data-view="'+k+'" '+((state.view===k||(k==='case'&&['cases','report'].includes(state.view)))?'aria-current="page"':'')+'><span class="navicon" aria-hidden="true">'+u+'</span>'+t+'</button>').join('')}
const CASE_FILTERS=[['all','전체'],['open','진행 중'],['fix','보완 필요'],['soon','7일 내 기한'],['done','검토 기록 완료']];
// 건에 걸린 기한. 처리기한은 시각까지 있다.
const NOW=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).format(new Date());
const caseDues=c=>[['민원 처리기한',caseProcessDate(c)],isTemp(c)?['승인기간 종료',periodEnd(c)]:['신고·제출 기한',caseFiling(c).date]].filter(x=>x[1]);
const isLate=(d,now=NOW())=>d.length>10?d<now:d<now.slice(0,10);
function caseMatches(c,k,reference=TODAY()){
 const open=c.status!=='검토 기록 완료';
 if(k==='late')return open&&caseDues(c).some(x=>isLate(x[1],reference===TODAY()?NOW():reference+' 00:00'));
 if(k==='open')return open;
 if(k==='done')return !open;
 if(k==='fix')return open&&progress(c).fix>0;
 if(k==='soon')return open&&[deadlineFor(c),caseProcessDate(c).slice(0,10)].filter(Boolean).some(x=>{const n=daysBetween(reference,x);return n!==null&&n>=0&&n<=7});
 return true;
}
function caseCount(k){return state.cases.filter(c=>caseMatches(c,k)).length}
function openCases(k='all'){state.caseFilter=k==='late'||CASE_FILTERS.some(([id])=>id===k)?k:'all';go('cases')}
function caseListView(){
 const k=state.caseFilter,late=caseCount('late'),filtered=state.cases.filter(c=>caseMatches(c,k)).sort((a,b)=>caseMatches(a,'late')-caseMatches(b,'late')),tabs=late||k==='late'?[CASE_FILTERS[0],['late','기한 지남'],...CASE_FILTERS.slice(1)]:CASE_FILTERS;
 main.innerHTML=head('업무 검토','현황별 검토 기록을 조회하고 해당 건을 계속 검토합니다.','<div class="row">'+button('새 검토','new-menu','primary')+button('이 기기 기록 전체 삭제','erase-all','small danger')+'</div>')+(active()?(c=>'<section class="card resume"><div><small>이어서 하기</small><h2>'+esc(c.label)+' · '+esc(T(c.task).name)+'</h2><p class="muted">'+(caseBrief(c)?esc(caseBrief(c))+' · ':'')+'확인 '+progress(c).done+' / '+progress(c).total+'</p></div>'+button('계속 검토','go-case','primary')+'</section>')(active()):'')+
 '<div class="tooltabs case-filters" role="group" aria-label="검토 기록 상태 필터">'+tabs.map(([id,label])=>button(label+' '+caseCount(id),'case-filter',(k===id?'on':'')+(id==='late'?' late':''),'data-filter="'+id+'" aria-pressed="'+(k===id)+'"')).join('')+'</div>'+
 (filtered.length?caseList([...filtered].reverse()):'<div class="empty">해당 상태의 검토 기록이 없습니다.'+(k==='all'?' 업무를 선택하여 시작하세요.':' 다른 상태 또는 전체 기록을 선택하세요.')+'</div>');
}
let heroRenderer=null;
function home(){const tiles=[['calc','∑','지정수량·법정대상','품목 합산부터 시설별 의무·기준 확인까지'],['cases','▤','검토 기록','진행 중인 건과 완료 기록을 관리'],['tools','◷','기한·전문 계산','배수·임시저장 종료일·신고와 처리기한'],['sources','≡','법령 및 개정 사항','법령 원문·개정 사항과 검증 범위']];
main.innerHTML='<div class="home-overview"><section class="hero"><div><h1><span>위험물 업무,</span> <span>검토에서 기록까지</span></h1><p>접수 유형을 선택하고 대상 조건을 입력하면 업무별 확인 항목, 법령 근거, 보완사항을 한 곳에서 정리합니다.</p>'+button('새 업무 검토 시작','new-menu','primary')+'</div>'+(heroRenderer?heroRenderer():'<div class="hero-art" aria-hidden="true"><div class="art-orbit"></div><div class="art-sheet art-back"><i></i><i></i><i></i></div><div class="art-sheet art-front"><div class="art-heading"><span></span><b></b></div><div class="art-graph"><i></i><i></i><i></i><i></i><i></i></div><div class="art-line"><i></i><b></b></div><div class="art-line"><i></i><b></b></div></div><div class="art-chip"><i></i><i></i><i></i></div></div>')+'</section>'+
'<div class="stats">'+CASE_FILTERS.slice(1).map(([k,label])=>'<button type="button" class="stat '+(['fix','soon'].includes(k)?'warn':'')+'" data-action="case-filter" data-filter="'+k+'" aria-label="'+label+' '+caseCount(k)+'건, 검토 기록 보기"><span>'+label+'</span><strong>'+caseCount(k)+'</strong><span class="stat-arrow" aria-hidden="true">↗</span></button>').join('')+'</div></div>'+
'<div class="sectionhead"><h2>실무 도구</h2></div><div class="grid home-tools">'+tiles.map(([v,i,t,d])=>'<button class="tile" data-view="'+v+'"><span class="ticon" aria-hidden="true">'+i+'</span><strong>'+t+'</strong><p>'+d+'</p><span class="go">열기 →</span></button>').join('')+'</div>'+
'<div class="sectionhead"><h2>최근 검토 기록</h2>'+button('전체 기록 보기','case-list','small')+'</div>'+caseList([...state.cases].reverse().slice(0,3),false)+
note('2027. 2. 17. 경기도 위험물안전관리 조례 전부개정 시행 예정. 기준일 선택과 부칙 확인을 지원합니다. 실제 민원인·사업장 개인정보 또는 시설 도면은 입력하지 마세요.','warn')}
// 목록에서 건을 알아볼 수 있게 시설·배수(처분은 처분 종류)를 붙인다.
function caseBrief(c){if(c.task==='enforce')return [kindName(c.disposition),f(c.facility)?.name].filter(Boolean).join(' · ');const N=dutyRatio(c).total;return [isMinor(c)||isSmall(c)?placeName(c):f(c.facility)?.name,N&&prettyNumber(fmt(N,2))+'배'].filter(Boolean).join(' · ')}
const dueText=d=>d.replace(/^\d{4}-\d{2}-\d{2}/,kday);
function lateAlert(){const n=caseCount('late');return n?'<section class="late-alert" role="status"><span><b>기한이 지난 건 '+n+'개</b>가 있습니다.</span>'+button('확인하기','case-filter','small','data-filter="late"')+'</section>':''}
function caseList(cases=state.cases,manage=true){
 if(!cases.length)return '<div class="empty">아직 검토 기록이 없습니다.<br>① 새 검토에서 업무 고르기<br>② 시설·품목·수량 넣기<br>③ 체크리스트 확인<br>④ 결과 인쇄</div>';
 return '<div class="list">'+cases.map(c=>{const p=progress(c),done=c.status==='검토 기록 완료',brief=caseBrief(c);
  return '<div class="listentry"><div><h3>'+esc(c.label)+' · '+esc(T(c.task).name)+'</h3>'+(brief?'<div class="case-brief">'+esc(brief)+'</div>':'')+'<div class="sub">'+p.done+'/'+p.total+' 확인 · 기준일 '+esc(c.basis?kday(c.basis):'미정')+'</div>'+caseDues(c).map(([k,d])=>{const l=!done&&isLate(d);return '<div class="sub'+(l?' late':'')+'">'+k+' '+esc(dueText(d))+(l?' · 지남':'')+'</div>'}).join('')+'</div><div class="row">'+badge(c.status,done?'good':'blue')+button('열기','open-case','small','data-id="'+esc(c.id)+'"')+(manage?button('삭제','delete-case','small danger','data-id="'+esc(c.id)+'"'):'')+'</div></div>'}).join('')+'</div>'}
function tasks(){main.innerHTML=head('새 검토','민원·검사·안전관리 업무 유형별 확인 목록을 만듭니다.')+'<div class="card"><label class="field">업무 검색<input id="taskSearch" value="'+esc(state.filter)+'" placeholder="예: 임시저장, 지위승계, 예방규정"></label><div class="tooltabs topgap">'+['전체',...GROUPS].map(g=>button(g,'group',state.group===g?'small on':'small','data-group="'+esc(g)+'"')).join('')+'</div></div><div id="taskResults"></div>';taskResults();$('#taskSearch').addEventListener('input',e=>{state.filter=e.target.value;taskResults()})}
function taskCard(t){return '<button class="tile taskcard" data-action="new-case" data-id="'+t.id+'"><strong>'+esc(t.name)+'</strong><p>'+esc(t.desc)+'</p>'+taskPeriodText(t.id)+'<span class="go">검토 시작 →</span></button>'}
function taskResults(){const q=state.filter.trim().toLowerCase();let any=0;$('#taskResults').innerHTML=GROUPS.filter(g=>state.group==='전체'||state.group===g).map(g=>{const a=TASKS.filter(t=>t.group===g&&(!q||(t.name+t.desc+t.ref).toLowerCase().includes(q)));any+=a.length;if(!a.length)return '';return '<section class="taskgroups"><h2>'+g+' <small>'+a.length+'</small></h2><div class="grid taskgrid">'+a.map(taskCard).join('')+'</div></section>'}).join('');if(!any)$('#taskResults').innerHTML='<div class="empty topgap">검색 결과가 없습니다.</div>'}
function casePanels(c,t,status=true){const p=progress(c);return (!status?'':'<section class="card"><div class="row spread"><h2>검토 현황</h2><span id="recordStatus">'+badge(c.status,c.status==='검토 기록 완료'?'good':'blue')+'</span></div><div class="bigvalue" id="pvalue">'+p.pct+'%</div><div class="progress topgap"><div id="pbar" style="width:'+p.pct+'%"></div></div><div class="topgap"><div class="metric"><span>'+(c.task==='enforce'?'완료한 단계':'확인 완료')+' / 전체</span><b id="pdone">'+p.done+' / '+p.total+'</b></div>'+(c.task==='enforce'?'':'<div class="metric"><span>'+stName(c,'fix')+'</span><b id="pfix">'+p.fix+'</b></div><div class="metric"><span>'+stName(c,'unknown')+'</span><b id="punknown">'+p.unknown+'</b></div>')+'</div></section>')+'<section class="card"><h2>적용 근거</h2><p class="muted" id="basisMessage">'+esc(dateMessage(c))+'</p><p id="basisLabel">기준일 <b>'+esc(c.basis||'미정')+'</b> · '+era(c)+' 조례</p><div id="basisRefs">'+refs(legalRefs(c,t))+'</div>'+note('근거 링크의 시행일·별표·부칙은 별도 확인해야 합니다.','warn')+'</section>'} 
const STEP_GUIDE=(c,t)=>state.step===0?'모르는 칸은 비워 둬도 됩니다.':state.step===1?'넣으면 배수와 의무를 바로 계산합니다.':state.step===2?isSite(c)?'서류를 먼저 보고 현장을 확인하세요.':'하나씩 확인하세요. 자동 저장됩니다.':'남은 항목을 확인하고 인쇄하세요.';
function caseView(){stampChecks(active());const c=active();if(!c){main.innerHTML=head('건별 검토','업무를 선택하고 검토를 시작하세요.',button('업무 선택','new-menu','primary'))+caseList();return}
 const t=T(c.task),tabs=[[0,isMinor(c)?'기본 정보·품목':'기본 정보'],...(t.facility?[[1,'시설·위험물']]:[]),[2,c.task==='enforce'?'업무 진행 순서':isSite(c)?'점검':'검토 체크리스트'],[3,'결과·출력']];
 // 시설 조건이 필요 없는 업무(지위승계·처분 등)는 시설·위험물 단계를 두지 않는다.
 if(!t.facility&&state.step===1)state.step=0;
 const intro=head(t.name,STEP_GUIDE(c,t),button('전체 검토 기록','case-list','small'))+
 '<div class="steps'+(tabs.length===3?' three':'')+'" role="group" aria-label="검토 단계">'+tabs.map(([i,a],n)=>'<button type="button" class="step '+(state.step===i?'on':'')+'" data-action="step" data-step="'+i+'"><span>'+(n+1)+'</span>'+a+'</button>').join('')+'</div>';
 if(state.step===1){
   main.innerHTML=intro+'<div id="workbody">'+integratedWorkspace(c,true)+'</div>';bindFields(c);bindMaterials(c);return;
 }
 main.innerHTML=intro+'<div class="workspace"><div class="stack" id="workbody"></div><div class="stack">'+casePanels(c,t,state.step!==3&&!isSite(c))+'</div></div>';
 const box=$('#workbody');if(state.step===0)box.innerHTML=basic(c,t);if(state.step===2)box.innerHTML=checkBody(c);if(state.step===3)box.innerHTML=resultBody(c);bindFields(c);if(state.step===2)bindChecks(c);if(state.step===0&&isMinor(c))bindMaterials(c)
}
function basic(c,t){let spec=isMinor(c)?minorFields(c):'',target=inSite(c)?select('permitMode','무엇을 점검하나요?',c.permitMode||'permitted',[...SITE_MODES,...(c.permitMode==='unknown'?[['unknown','미확인']]:[])]):'';const next='<div class="row topgap">'+button('다음: 검토 체크리스트','step','primary','data-step="2"')+'</div>';
if(isTemp(c)){spec+=field('start','저장·취급 시작일',c.start,'date')+field('period','기간 (시작일 포함, 일)',c.period,'number','min="1" max="'+val('temp',lawDate(c))+'" step="1"')+'<label class="field">계산상 종료일<input readonly id="periodEnd" value="'+esc(periodEnd(c)||'—')+'"></label>'+select('extension','기존 승인 이력',c.extension,[['no','없음'],['yes','있음 (반복승인 검토)'],['unknown','미확인']]);if(c.extension==='yes')spec+=field('previousDate','기존 승인 종료일 (참고)',c.previousDate,'date');spec+=area('facts','임시 저장·취급 사유(비식별 요약)',c.facts,'예: 공사기간 중 한시적 저장')}
if(c.task==='quantity')spec+=field('previousQty','기존 허가 지정수량 배수 (참고)',c.previousQty,'text','inputmode="decimal" maxlength="30"')+select('exception','위치·구조·설비 변경 여부',c.exception,[['no','변경 없음'],['yes','변경 있음'],['unknown','미확인']]);
if(c.task==='enforce')spec+=penaltyFields(c)+'<div id="penaltyBox">'+penaltyBox(c)+'</div>'+area('facts','위반사실 요약 (비식별)',c.facts,'발생일, 장소 유형, 확인한 사실·증거 종류. 실제 개인정보 입력 금지');
return '<section class="card"><h2>대상 및 기준일</h2><p class="muted">실제 상호·대표자·주소·연락처·시설 상세정보를 입력하지 마세요.</p><div class="formgrid">'+target+field('label','검토 이름 (상호·성명 제외)',c.label,'text','maxlength="50"')+field('basis',c.task==='enforce'?'위반한 날 (법령 적용 기준일)':'법령 적용 기준일',c.basis,'date')+spec+'</div>'+procSection(c)+'<div id="basicDateMessage">'+note(dateMessage(c),'warn')+'</div>'+(t.facility?'<div class="inline-context">'+(c.facility?'선택 시설: '+esc(f(c.facility)?.name||'미선택'):'시설 유형·조건은 다음 단계에서 입력합니다.')+'</div>':'')+
(isTemp(c)?'<div id="tempNotice">'+tempBanner(c)+'</div>':'')+(c.task==='enforce'?enforceReference():'')+
(isMinor(c)?'</section>'+calcBody(c,true,false)+'<section class="card"><h2>적용할 기준</h2><div id="minorResult">'+minorVerdict(c)+'</div>'+next+'</section>':'<div class="row topgap">'+(t.facility?button('다음: 시설·위험물','step','primary','data-step="1"'):button('다음: '+(c.task==='enforce'?'업무 진행 순서':'검토 체크리스트'),'step','primary','data-step="2"'))+ '</div></section>')+(!t.facility&&c.task!=='enforce'?caseDeadlinePanel(c,!PROCESS.some(p=>p.task===c.task)):'')}
function tempBanner(c){let t=era(c)==='개정'?'전부개정 조례 제10조: 위치도와 배치도, 신청서 사본 승인표시 통보, 반복승인 제한(컨테이너식 예외) 검토.':'종전 조례 제11조: 승인서식 및 첨부란 원문 확인, 상응 시설기준 및 특례 검토.';if(c.start&&periodEnd(c)&&c.start<REV&&periodEnd(c)>=REV)t+=' 승인기간 중 개정 조례가 시행되지만, 시행 전에 승인받거나 신청한 건은 종전 조례를 적용합니다(부칙 제3조).';if(c.extension==='yes')t+=' 기존 승인 이력이 있으므로 단순 연장·변경을 확정하지 않습니다.';return note(t,'warn')}
function caseFiling(c){return eligibleEvents(c).includes(c.eventType)?filingCalc(c.eventType,c.eventDate,c.midnight==='yes',c.holidays):{date:'',error:'선택한 업무·법정대상에 적용되는 신고·제출기한이 없습니다.'}}
function deadlineFor(c){const r=caseFiling(c);if(r.date)return r.date;if(isTemp(c))return periodEnd(c);return ''}
function taskPeriodText(task){let p=PROCESS.filter(x=>x.task===task);if(!p.length)return '';let labels=[...new Set(p.map(x=>processLabel(x).replace('유기 · ','').replace('실제검사기간','검사기간')))];return '<span class="task-period">처리기한 '+esc(labels.join(' 또는 '))+(labels.length>1?' (유형별)':'')+'</span>'}
function termHold(ref,date){if(!validDate(date))return '';const h=holdsFor(ref,date);return h.length?'<p><strong>개정 확인 필요: '+esc(holdText(h))+'. 이 결과는 개정 전 기준입니다.</strong></p>':''}
function filingResultHTML(r,idx){let label=idx!==''?filingText(idx,r.date?r.event:'')||'업무를 선택하세요':'업무를 선택하세요';return '<div class="date-result"><span class="result-eyebrow">'+esc(label)+'</span><div class="bigvalue">'+esc(r.date||'—')+'</div><p>'+esc(r.error|| (r.prior?(Number(idx)===7?'사용 시작 전 제출 의무 · 직전 근무일은 안전한 권장일 (시작 시각 전 제출 여부 확인)':'예정일 역산 · 휴일이면 직전 근무일 권장 (법정 기준일 '+r.base+')'):(r.midnight?'초일 산입 (00:00 시작)':'초일 불산입')+' · 중간 주말·공휴일 산입 · 말일 휴일 순연'))+'</p>'+(r.date&&calNote(r.date)?'<p>'+esc(calNote(r.date))+'</p>':'')+termHold(idx!==''?DEADLINES[Number(idx)]?.[2]:'',r.event)+(r.skipped?.length?'<div class="excluded">'+esc(r.skipped.join(' / '))+'</div>':'')+'<p>'+refs((idx!==''?DEADLINES[Number(idx)]?.[2]||'':'')+';B:제6조;C:제157조·제161조')+'</p></div>'}
function processResultHTML(o,task){const p=selectedProc(o,task),r=processResult(o,task);return '<div class="date-result agency"><span class="result-eyebrow">'+esc(processLabel(p,receiptDay(o.receipt))+(r.date&&p?.days===null?' · 확인값 '+(r.days===0?'즉시':r.days+'일'):r.date&&typeof p?.days==='string'?' = '+r.days+'일':''))+'</span><div class="bigvalue">'+esc(r.date?r.date+(r.time?' '+r.time:''):'—')+'</div><p>'+esc(r.error||(r.hourly?'접수시각 기준 · 토/공휴일 및 비근무시간 제외 · 1일=8근무시간':'초일 산입 · 토/공휴일 제외 · 마지막 근무일 종료'))+'</p>'+(r.adjust?'<p>사용자 확인 제외·연장량: '+r.adjust+(r.hourly?' 근무시간':' 근무일')+'</p>':'')+(r.date&&calNote(r.date)?'<p>'+esc(calNote(r.date))+'</p>':'')+termHold(p?.url?'R:'+formPart(p.source)+';M:제19조;ME:제19조':'M:제19조;ME:제19조',receiptDay(o.receipt))+(r.skipped?.length?'<div class="excluded">'+esc(r.skipped.join(' / '))+'</div>':'')+'<p>'+ (p?(p.url?directLink(p.source,p.url)+lawMark('R',formPart(p.source)):esc(p.source||'')+' '):'')+refs('M:제19조;ME:제19~21조')+'</p></div>'}
function procFields(o,task,kind){const p=selectedProc(o,task),ps=kind==='field'?caseProcessOptions(o):PROCESS.filter(x=>!task||x.task===task),manual=p?.days===null,mode=kind==='tool'?'data-tool':'data-field',val=(k)=>esc(o[k]||''),inp=(k,label,type='text',attrs='')=>'<label class="field">'+label+'<input type="'+type+'" '+mode+'="'+k+'" value="'+val(k)+'" '+attrs+'></label>';
 const opts=ps.map(x=>'<option value="'+x.id+'" '+(p?.id===x.id?'selected':'')+'>'+esc(x.label+' · '+processLabel(x))+'</option>').join('');
 return '<div class="formgrid"><label class="field wide">민원 세부 유형<select '+mode+'="procId"><option value="">선택하세요</option>'+opts+'</select></label>'+dtField('정식 접수 일시 (한국시간)',mode+'="receipt"',o.receipt)+(typeof p?.days==='string'?inp('actualDays','공식 확인 실제검사기간 (일)','number','min="1" max="355"'):'')+(manual?inp('manualDays','확인한 처리기간 (0=즉시, 일)','number','min="0" max="365"')+inp('manualRef','처리기간 공식 근거 (필수)'):'')+inp('adjust','처리기간에서 빼거나 늘릴 시간 ('+(procedureDays(p,o.manualDays,o.actualDays)>5?'근무일':'근무시간')+', 선택)','number','min="0" max="3650" step="1"')+'</div>'}
function holidayField(o,mode){return '<label class="field topgap">추가 공휴일 / 임시공휴일 (선택)<input '+mode+'="holidays" value="'+esc(o.holidays||'')+'" placeholder="2027-01-04, 2027-01-05"><small>2026~2027년 공식 달력, 2028년은 추정값. 임시공휴일은 직접 추가하세요.</small></label>'}
function processingNote(){return note('업무시간 가정: 평일 09:00~18:00, 12:00~13:00 제외. 실제 접수일시·관서 운영시간 확인. 제외·연장은 민원처리법 시행령 제20·21조에 따른 확인량만 입력하세요. 실제검사기간 가산형은 관서에서 확인한 실제검사기간(일)을 입력한 경우에만 산정합니다.','warn')}
function caseProcessContext(c){const ps=caseProcessOptions(c);const p=selectedProc(c,c.task);return p&&ps.some(x=>x.id===p.id)?c:{...c,procId:'',actualDays:'',manualDays:'',manualRef:'',adjust:''}}
function caseProcessLabel(c){const o=caseProcessContext(c);return caseProcessOptions(c).length?processLabel(selectedProc(o,c.task),receiptDay(o.receipt)):'해당·확인된 처리기간 없음'}
function caseProcessDate(c){const o=caseProcessContext(c);return caseProcessOptions(c).length?processDate(o,c.task):''}
// 민원인의 신고·제출기한. 해당 업무가 없으면 칸을 만들지 않는다.
function caseDeadlinePanel(c,holiday=true){
 const allowed=eligibleEvents(c),idx=allowed.includes(c.eventType)?c.eventType:'';if(!allowed.length)return '';
 return '<section class="card deadline-panel"><h2>민원인의 신고·제출기한</h2><div class="formgrid">'+select('eventType','적용 업무',idx,allowed.map(i=>[i,DEADLINES[Number(i)][0]+' · '+filingText(i,c.eventDate)]))+(idx!==''?field('eventDate',DEADLINES[Number(idx)]?.[3]||'사유 발생일/예정일',c.eventDate,'date')+(DEADLINES[Number(idx)]?.[1]>0?select('midnight','기산점',c.midnight||'no',[['no','일반 (초일 불산입)'],['yes','오전 0시 시작 확인 (초일 산입)']]):''):'')+'</div><div id="filingCase">'+(idx!==''?filingResultHTML(caseFiling(c),idx):note('해당하는 신고·제출 업무를 선택하세요.'))+'</div>'+(holiday?holidayField(c,'data-field'):'')+'</section>'
}
// 소방서 민원 처리기한: 접수일시와 함께 기본 정보에서 입력한다.
function procSection(c){
 if(!PROCESS.some(p=>p.task===c.task))return '';
 const ps=caseProcessOptions(c),o=caseProcessContext(c);
 return '<div class="proc-box"><h3>민원 처리기한</h3>'+(ps.length?procFields(o,c.task,'field')+'<div id="processingCase">'+processResultHTML(o,c.task)+'</div>':'<div class="formgrid">'+dtField('정식 접수 일시 (한국시간)','data-field="receipt"',c.receipt)+'</div>'+note('시설 유형과 품목을 입력하면 처리기한이 계산됩니다.'))+'<details class="result-more"><summary>공휴일·업무시간 기준</summary>'+holidayField(c,'data-field')+processingNote()+'</details></div>';
}
function calcBody(c,inCase,mix=!inCase||MIX_TASKS.includes(c.task),head=''){const r=ratio(c),mixBox=mix?'<div id="mixResult" aria-live="polite">'+mixPanel(c)+'</div>':'';return '<section class="card"><div class="row spread"><h2>'+(head?'보관 혼재·이격거리':'지정수량')+'</h2>'+(c.materials.length<2?'':c.samePlace==='yes'?badge('같은 장소 보관','good'):c.samePlace==='no'?badge('다른 장소 보관','warn'):badge('보관 장소 미선택','warn'))+'</div>'+(head?'<div class="formgrid">'+head+'</div>':'')+'<div id="materialRows">'+materialRows(c)+'</div>'+(c.materials.length<2?'':select('samePlace','입력한 품목을 어디에 보관하나요?',c.samePlace,[['yes','같은 장소에 보관'],['no','다른 장소에 따로 보관']]))+'<div class="row topgap">'+button('＋ 품목 추가','add-material')+(c.materials.length?button('품목 초기화','clear-material','small danger'):'')+'</div>'+(head?mixBox:'')+'<div id="ratioResult">'+(c.materials.length?ratioResult(c):'')+'</div>'+(c.materials.length?note('품명은 시험성적서 등 분류 자료로 먼저 확인하세요. kg과 L는 서로 바꿔 계산하지 않습니다.'):'')+(head?'':mixBox)+'<p>'+refs('L:제5조제5항;E:제3조·별표 1')+'</p>'+(inCase?'':'<details class="basis-more"'+(c.basis?' open':'')+'><summary>기준일 바꾸기 <small>비워 두면 오늘</small></summary>'+field('basis','판정 기준일',c.basis||'','date')+'</details>')+'</section>'}
// 용기 × 개수로 최대수량을 구한다. packs=[[용기 크기, 개수], …]. 소수도 오차 없이 곱하고, 한 칸이라도 비면 수량을 비워 둔다.
function packQty(ps){let t=integer(0);for(const [s,n] of ps){const a=dec(s),b=/^\d{1,9}$/.test(String(n).trim())?dec(n):null;if(!a||!b)return '';t=add(t,frac(a.n*b.n,a.d*b.d))}return fmt(t)}
const packText=(r,u)=>r.packs?.length&&packQty(r.packs)===r.q?r.packs.map(([s,n])=>prettyNumber(s.trim())+' '+u+' × '+prettyNumber(n.trim())+'개').join(' + '):'';
const packSum=(p,u)=>{const q=packQty([p]);return q?'= '+prettyNumber(q)+' '+u:''};
// 저장본에서 읽은 용기 내역. 형식이 맞고 합이 수량과 같을 때만 살린다.
function packsOf(z){const p=Array.isArray(z.packs)&&z.packs.length&&z.packs.length<=20&&z.packs.every(x=>Array.isArray(x)&&x.length===2)?z.packs.map(x=>x.map(v=>String(v??'').slice(0,12).replace(/[^\d.]/g,''))):null;return p&&packQty(p)===String(z.q??'')?{packs:p}:{}}
function packHTML(r,i,u){
 if(!r.packs?.length)return '<div class="pack">'+button('용기 × 개수로 계산','pack-add','small','data-i="'+i+'"')+'</div>';
 return '<div class="pack">'+r.packs.map((p,j)=>{const inp=(k,label,mode,ph,unit)=>'<label><input data-pack="'+k+'" data-i="'+i+'" data-j="'+j+'" inputmode="'+mode+'" maxlength="12" value="'+esc(p[k])+'" placeholder="'+ph+'" aria-label="'+label+'"><i>'+esc(unit)+'</i></label>';
  return '<div class="pack-row">'+inp(0,'용기 1개 크기','decimal','용기',u)+'<span>×</span>'+inp(1,'용기 개수','numeric','개수','개')+'<b data-packsum="'+i+'-'+j+'">'+esc(packSum(p,u))+'</b>'+(r.packs.length>1?button('×','pack-del','small','data-i="'+i+'" data-j="'+j+'" aria-label="이 용기 삭제"'):'')+'</div>'}).join('')+'<div class="pack-foot">'+button('＋ 다른 크기 용기','pack-add','small','data-i="'+i+'"')+button('직접 입력','pack-off','small','data-i="'+i+'"')+'</div><small class="pack-unit">이 품명은 <b>'+esc(u)+'</b>로 계산합니다. 용기에 '+(u==='L'?'kg':'L')+'로 적혀 있으면 '+esc(u)+'로 바꿔 넣으세요.</small></div>';
}
function materialRows(c){if(!c.materials.length)return '<div class="empty topgap">아래 "품목 추가"를 누르고 품명과 수량을 넣으면 지정수량 배수가 계산됩니다.</div>';return c.materials.map((r,i)=>{const m=material(r.mid);return '<div class="material" data-index="'+i+'"><label class="field material-name">품명<select data-mat="mid" data-i="'+i+'"><option value="">품명 선택</option>'+['제1류','제2류','제3류','제4류','제5류','제6류'].map(g=>optionHead(g)+MATERIALS.filter(x=>x.group===g).map(x=>'<option value="'+x.id+'" '+(x.id===r.mid?'selected':'')+'>'+esc(x.name)+'</option>').join('')).join('')+'</select></label><label class="field">지정수량 '+esc(m?.units||'')+'<select data-mat="d" data-i="'+i+'" '+(!m?'disabled':'')+'><option value="">선택</option>'+(m?matOptions(m,lawDate(c)).map((o,_,all)=>'<option value="'+o+'" '+(String(o)===String(r.d)||all.length===1&&r.d?'selected':'')+'>'+o.toLocaleString('ko-KR')+'</option>').join(''):'')+'</select></label><label class="field">최대수량 '+esc(m?.units||'')+'<input data-mat="q" data-i="'+i+'" inputmode="decimal" maxlength="20" value="'+esc(r.q)+'" placeholder="'+(r.packs?.length?'자동 계산':'0')+'"'+(r.packs?.length?' readonly':'')+'></label>'+button('삭제','remove-material','remove small','data-i="'+i+'"')+(m?.options.length>1?'<label class="row wide"><input type="checkbox" data-mat="confirm" data-i="'+i+'" '+(r.confirm?'checked':'')+'> <small>성상·시험성적서 등으로 해당 지정수량을 확인했습니다.</small></label>':'')+(m?packHTML(r,i,m.units):'')+'</div>'}).join('')}
function ratioResult(c){const r=ratio(c),h=holdsFor('E:별표 1',lawDate(c)),hn=h.length?note('개정 확인 필요: '+holdText(h)+'. 지정수량이 개정 전 기준일 수 있습니다.','bad'):'';if(!r.ok)return hn+note(r.err,'warn');return hn+'<div class="card topgap ratio-display" style="box-shadow:none"><span class="muted">합산 배수</span><div class="bigvalue">'+esc(prettyNumber(ratioLabel(r)))+' 배</div>'+((inTask(c)&&c.task!=='install'||inSite(c))&&cmp(r.total,integer(1))>=0?'':'<p>'+esc(classification(r))+'</p>')+(r.items.length<2?'<p class="ratio-one">'+r.items.map(x=>esc(prettyNumber(x.q)+' '+x.m.units)+' ÷ 지정수량 '+esc(prettyNumber(String(x.d))+' '+x.m.units)).join('')+'</p>':'<div class="tablewrap"><table class="table"><thead><tr><th>품명</th><th>수량 / 지정수량</th><th>배수</th></tr></thead><tbody>'+r.items.map(x=>'<tr><td>'+esc(x.m.group+' '+x.m.name)+'</td><td>'+esc(prettyNumber(x.q))+' / '+esc(prettyNumber(String(x.d))+' '+x.m.units)+'</td><td>'+esc(fmt(x.v))+'</td></tr>').join('')+'</tbody></table></div>')+(/\.\d{6}/.test(fmt(r.total))||r.items.some(x=>/\.\d{6}/.test(fmt(x.v)))?'<small>소수점 6자리까지 반올림해 보여주고, 판정은 반올림 전 값으로 합니다.</small>':'')+'</div>'}
function calcView(){const c=state.standalone;main.innerHTML=head('위험물 업무판단','품목과 시설을 넣으면 지정수량 배수와 지켜야 할 의무가 나옵니다.')+integratedWorkspace(c,false);bindFields(c);bindMaterials(c)}
function integratedWorkspace(c,inCase){
 const t=inCase?T(c.task):null,facilityRelevant=!inCase||t.facility;
 const side=isSmall(c)?'<section class="card assessment-panel"><h2>적용할 기준</h2><div class="formgrid topgap">'+minorFields(c)+'</div><div id="minorResult" aria-live="polite">'+minorVerdict(c)+'</div></section>':isIllegal(c)?'<section class="card assessment-panel"><h2>무허가 여부</h2><div id="dutyResult" class="topgap" aria-live="polite">'+illegalVerdict(c)+'</div></section>':facilityRelevant?'<section class="card assessment-panel"><div class="row spread"><h2>'+(inCase&&inTask(c)?'시설 조건':'시설과 법정의무')+'</h2></div><div class="formgrid topgap">'+dutyFields(c,true)+'</div><div id="dutyBasis" class="inline-context" aria-live="polite">'+dutyBasis(c)+'</div><div id="dutyResult" aria-live="polite">'+dutyOverview(c,false)+'</div></section><div id="techPanel">'+technicalPanel(c)+'</div>':
 '<section class="card"><h2>품목 참고</h2><p class="muted">이 업무는 시설 법정대상 판정이 필수 입력이 아닙니다. 필요시 품목을 기록하고 체크리스트로 이동하세요.</p></section>';
 const routes=!inCase?'<section class="card route-panel"><h2>관련 업무</h2><div id="calcRoute">'+route(c)+'</div></section>':'';
 const timing=inCase&&t.facility&&!inSite(c)?'<div id="caseTiming" data-signature="'+esc(timingSignature(c))+'">'+caseDeadlinePanel(c)+'</div>':'';
 return '<div class="workspace integrated"><div class="stack integrated-primary"><div class="quantity-section">'+(isSmall(c)?calcBody(c,true,false):calcBody(c,inCase))+'</div>'+timing+(inCase?'<div class="case-next row">'+button(isSite(c)?'다음: 점검 시작':'다음: 검토 체크리스트','step','primary','data-step="2"')+'</div>':'')+'</div><div class="stack integrated-secondary"><div class="stack assessment-section">'+side+'</div>'+routes+(inCase?'<div class="stack case-sideinfo">'+casePanels(c,t,!inSite(c))+'</div>':'')+'</div></div>';
}
function dutyBasis(c){const dr=dutyRatio(c);return c.facility?'지정수량 배수: '+(dr.total===null?'미확인':esc(prettyNumber(fmt(dr.total)))+'배')+' · '+esc(dr.source):''}
// 허가시설은 '이 조건의 설치·구조 기준'(needs.js)에 합쳤다. 임시저장은 그 요약이 없어 준용 기준 목록을 그대로 쓴다.
function technicalPanel(c){const x=f(c.facility);if(!x||!(isTemp(c)||c.permitMode==='temp'))return '';const items=facilityItems({...c,task:isTemp(c)||c.permitMode==='temp'?'temporary':(c.task||'inspection'),basis:c.basis||TODAY()});
 return '<details class="card technical-panel"><summary><span>'+esc(x.name)+' 기술기준</span><small>'+items.length+'개 항목 · 별표 '+x.annex+'</small></summary><p>'+refs('R:제'+x.article+'조·별표 '+x.annex)+'</p><div class="list">'+items.map(a=>'<div class="listentry"><div><h3>'+esc(a.title)+'</h3>'+refs(a.ref)+'</div></div>').join('')+'</div>'+tempNote({...c,basis:c.basis||TODAY()})+'</details>'}
function routeTasks(c){
 const groups=new Map(),add=(id,reason)=>{if(!T(id)||id===c.task)return;if(!groups.has(id))groups.set(id,[]);if(reason&&!groups.get(id).includes(reason))groups.get(id).push(reason)};
 const r=ratio(c),dr=dutyRatio(c),permit=()=>{add('install','새로 설치할 때 · 지정수량 이상, 허가 예외 검토');add('change','기존 시설의 위치·구조·설비를 바꿀 때')};
 if(r.ok&&cmp(r.total,integer(0))>0){
   if(cmp(r.total,integer(1))>=0){if(c.permitMode!=='temp')permit();if(!c.facility||TEMP_TYPES.includes(c.facility))add('temporary','임시저장·취급 승인 가능 여부 검토')}
   else add('minor',cmp(r.total,FIFTH)>=0?'지정수량의 5분의 1 이상 1배 미만':'지정수량의 5분의 1 미만 · 조례 기본 기준');
 }else if(!c.materials?.length&&dr.total!==null&&cmp(dr.total,integer(1))>=0&&c.permitMode!=='temp')permit();
 for(const d of legalDuties(c))if(d.status==='yes'&&d.task){add(d.task,d.name);if(d.id==='technology')add('change',d.name)}
 if(c.facility)add('inspection','선택 시설의 구조·설비 및 유지관리 기준');
 return [...groups].map(([id,reasons])=>({id,reasons}));
}
function route(c){const groups=routeTasks(c);return groups.length?'<p class="muted">누르면 넣은 품목과 시설을 그대로 옮겨 새 검토를 시작합니다.</p><div class="route-list">'+groups.map(({id,reasons})=>'<button type="button" class="route-link" data-action="transfer-case" data-id="'+esc(id)+'"><span><strong>'+esc(T(id).name)+'</strong>'+(w=>w?'<small>'+esc(w)+'</small>':'')(reasons.filter(x=>!T(id).name.includes(x)).join(' · '))+'</span><b aria-hidden="true">→</b></button>').join('')+'</div>':note('품목이나 시설을 고르면 관련 업무가 나옵니다.')}
function flowBody(c){
 const a=checklist(c),R=penaltyResult(c);
 return '<section class="card"><div class="row spread"><h2>업무 진행 순서</h2>'+badge(a.length+'단계','blue')+'</div>'+
 (R?'<div class="criteria-context"><strong>'+esc(kindName(c.disposition)+' · '+R.V.name)+'</strong><span>'+esc(R.ok?(R.degree?R.degree+' → ':'')+R.text:'차수 또는 신고 상태 미선택')+'</span></div>':note('기본 정보에서 처분 종류와 위반사항을 선택하면 그에 맞는 순서로 바뀝니다. 아래는 공통 순서입니다.','warn'))+legacyDetails(c)+
 '<ol class="flow">'+a.map((x,i)=>{const ch=c.checks[x.id]||{},ok=ch.status==='ok';return '<li class="flowstep'+(ok?' done':'')+(x.who?' '+x.who:'')+'"><span class="flownum" aria-hidden="true">'+(i+1)+'</span><div class="flowbody"><b>'+esc(x.title)+'</b>'+(R?'<span class="who">'+WORK_WHO[x.who||'']+'</span>':'')+(x.hint?'<div class="flowhint">'+x.hint.split('\n').map(h=>richLine(h,R?.degree)).join('')+'</div>':'')+'<div class="refs">'+refs(x.ref)+'</div><div class="flowact"><div class="checkstatus"><label class="checkconfirm '+(ok?'on':'')+'"><input type="checkbox" data-check="'+esc(x.id)+'" data-state="ok" '+(ok?'checked':'')+' aria-label="'+esc(x.title)+' 완료"> 완료</label></div><textarea data-checknote="'+esc(x.id)+'" rows="1" maxlength="500" aria-label="'+esc(x.title)+' 메모" placeholder="메모 (선택)">'+esc(ch.note||'')+'</textarea></div></div></li>'}).join('')+'</ol>'+
 '<div class="row topgap">'+button('이전','step','','data-step="0"')+button('다음: 결과·출력','step','primary','data-step="3"')+'</div></section>'
}
const moreOpen=ch=>['fix','unknown','na'].includes(ch.status)||!!ch.note?.trim();
// 현장점검: 단계 탭 → 구역별 항목 → 부적합 모아보기
function siteBad(c){const bad=stName(c,'fix'),l=checklist(c).filter(a=>c.checks[a.id]?.status==='fix');return '<h3>'+bad+' 모아보기 ('+l.length+')</h3>'+(l.length?'<ul>'+l.map(a=>{const k=c.checks[a.id];return '<li><b>'+esc(a.title)+'</b>'+(k.value&&a.ms?' 실측 '+esc(k.value)+a.ms.u:'')+(k.note?.trim()?'<br>'+esc(k.note):'')+'</li>'}).join('')+'</ul>':'<p class="muted">아직 없습니다.</p>')}
function siteTabs(c){const l=checklist(c);return STAGES.map((n,i)=>{const s=l.filter(a=>a.stage===i),d=s.filter(a=>['ok','fix','na'].includes(c.checks[a.id]?.status)).length;return '<button type="button" data-action="site-stage" data-stage="'+i+'" aria-pressed="'+(state.stage===i)+'">'+(i+1)+'. '+n+' <small>'+d+'/'+s.length+'</small></button>'}).join('')}
function siteBody(c){
 state.stage=state.stage===1?1:0;const all=siteItems(c).filter(x=>x.stage===state.stage),deep=all.filter(x=>x.deep);
 const zones=a=>[...new Set(a.map(x=>x.group))].map(g=>'<h3 class="site-zone">'+esc(g)+'</h3>'+a.filter(x=>x.group===g).map(item).join('')).join('');
 function item(x){const ch=c.checks[x.id]||{},st=ch.status||'none',m=x.ms,r=measure(m,ch.value);
  return '<div class="check site-item"><b>'+esc(x.title)+'</b>'+hintHTML(x.hint)+'<div class="site-foot"><div class="refs">'+refs(x.ref)+'</div>'+(st==='fix'||ch.note?.trim()?'':'<button type="button" class="check-toggle" data-action="site-memo">메모</button>')+'</div>'+
  (m?'<label class="site-measure"><span>'+esc(m.n)+' ('+esc(m.u)+')</span><input type="text" inputmode="decimal" maxlength="12" autocomplete="off" data-measure="'+esc(x.id)+'" value="'+esc(ch.value||'')+'" placeholder="실측값"></label><p class="site-verdict'+(r?r.ok?' good':r.ok===false?' bad':'':'')+'" aria-live="polite">'+esc(r?.text||'')+'</p>':'')+
  '<div class="checkstatus" role="group" aria-label="'+esc(x.title)+'"><div class="site-btns">'+(x.fact&&st!=='fix'?['ok','na']:['ok','fix','na']).map(k=>'<button type="button" data-check="'+esc(x.id)+'" data-state="'+k+'" class="s-'+k+(st===k?' on':'')+'" aria-pressed="'+(st===k)+'">'+stName(c,k)+'</button>').join('')+'</div>'+(st==='unknown'?'<p class="site-again">다시 확인할 항목입니다.</p>':againNote(ch))+
  '<textarea data-checknote="'+esc(x.id)+'" rows="1" maxlength="500" aria-label="'+esc(x.title)+' 메모" placeholder="메모 (선택)"'+(st==='fix'||ch.note?.trim()?'':' hidden')+'>'+esc(ch.note||'')+'</textarea></div></div>'}
 return '<section class="card site"><div class="site-tabs" id="siteTabs">'+siteTabs(c)+'</div>'+
 (isSmall(c)&&minorLevel(c)==='over'?note('입력한 수량이 지정수량 이상입니다. 소량위험물이 아니라 허가 대상입니다.','bad')+modeButton('none'):isSmall(c)&&(!minorLevel(c)||!c.minorPlace)?note('저장·취급 방식과 품목·수량을 넣으면 그에 맞는 조례 기준이 나옵니다.','warn')+'<div class="row">'+button('시설·위험물 입력하러 가기','step','small','data-step="1"')+'</div>':'')+
 (state.stage===1&&!f(c.facility)&&!isIllegal(c)&&!isSmall(c)?note('시설 유형을 고르면 그 시설에서 볼 항목이 나옵니다.','warn')+'<div class="row">'+button('시설·위험물 입력하러 가기','step','small','data-step="1"')+'</div>':'')+
 zones(all.filter(x=>!x.deep))+(deep.length?'<details class="site-deep"'+(deep.some(x=>siteMarked(c.checks[x.id]))?' open':'')+'><summary>허가 때 정해진 구조 '+deep.length+'개</summary><p class="muted">도면과 다르거나 의심될 때만 확인하세요. 표시한 항목만 점검 개수와 결과에 들어갑니다. '+refs('P:제12조제3항제4호다목')+'</p>'+zones(deep)+'</details>':'')+
 '<div class="site-bad" id="siteBad">'+siteBad(c)+'</div><div class="row topgap">'+(state.stage?button('이전: 서류단계','site-stage','','data-stage="0"')+button('다음: 결과·출력','step','primary','data-step="3"'):button('이전','step','','data-step="1"')+button('다음: 현장확인단계','site-stage','primary','data-stage="1"'))+'</div></section>';
}
function checkBody(c){
 if(c.task==='enforce')return flowBody(c);
 if(isSite(c))return siteBody(c);
 const a=checklist(c),groups=[...new Set(a.map(x=>x.group))],t=T(c.task),x=f(c.facility);
 const intro=(isTemp(c)&&x?'<div class="criteria-context"><strong>'+esc(x.name)+(x.id==='7'?' (컨테이너식)':'')+'</strong><span>적용 조례 및 선택 시설의 준용 기준</span><div>'+refs(legalRefs(c,t))+'</div></div>':'');
 const archive=legacyDetails(c);
 return '<section class="card"><div class="row spread"><h2>검토 항목</h2>'+badge(a.length+'개','blue')+'</div>'+
 '<p class="muted checklist-intro">확인한 항목은 "확인 완료"를 누르세요. 문제가 있거나 해당하지 않으면 옆의 "보완·해당 없음·메모"를 누르세요. 입력한 조건에 맞는 항목만 나옵니다.</p>'+intro+
 (t.facility&&!x?note('시설 유형을 아직 고르지 않아 공통 항목만 나옵니다. 2단계에서 시설과 품목을 넣으면 해당 기준이 추가됩니다.','warn')+'<div class="row">'+button('시설·위험물 입력하러 가기','step','small','data-step="1"')+'</div>':'')+
 (c.task==='change'?note('변경허가 대상은 변경 범위 및 기존 시설의 적용례를 우선 확인하세요. 변경과 관계없는 시설 기준은 사유를 적고 해당 없음으로 처리합니다.','warn'):'')+
 archive+
 groups.map(g=>'<section class="criteria-group"><div class="row spread criteria-heading"><h3>'+esc(g)+'</h3><small>'+a.filter(x=>x.group===g).length+'개</small></div>'+a.filter(x=>x.group===g).map(x=>{
 const ch=c.checks[x.id]||{},status=ch.status||'none';
 return '<div class="check"><div class="checktitle"><div>'+(x.kind==='D'?badge('법정서류','blue'):'')+'<b>'+esc(x.title)+'</b>'+hintHTML(x.hint)+'<div class="refs">'+refs(x.ref)+'</div></div></div>'+againNote(ch)+
 '<div class="checkstatus" role="group" aria-label="'+esc(x.title)+'"><div class="checkbar"><label class="checkconfirm '+(status==='ok'?'on':'')+'"><input type="checkbox" data-check="'+esc(x.id)+'" data-state="ok" '+(status==='ok'?'checked':'')+'> 확인 완료</label><button type="button" class="check-toggle" data-action="check-more" aria-expanded="'+moreOpen(ch)+'">보완·해당 없음·메모</button></div>'+
 '<div class="check-more"'+(moreOpen(ch)?'':' hidden')+'><div class="checkbar">'+['fix','unknown','na','none'].map(k=>'<button type="button" data-check="'+esc(x.id)+'" data-state="'+k+'" class="'+(status===k?'on':'')+'" aria-pressed="'+(status===k)+'">'+statusName[k]+'</button>').join('')+'</div>'+
 '<textarea data-checknote="'+esc(x.id)+'" rows="1" maxlength="500" aria-label="'+esc(x.title)+' 메모" placeholder="확인 근거·보완사항·해당 없음 사유">'+esc(ch.note||'')+'</textarea></div></div></div>'}).join('')+(isTemp(c)&&a.some(x=>x.group===g&&x.gid==='facility')?'<div class="temp-note">'+tempNote(c)+'</div>':'')+'</section>').join('')+
 '<div class="row topgap">'+button('이전','step','','data-step="'+(T(c.task).facility?1:0)+'"')+button('다음: 결과·출력','step','primary','data-step="3"')+'</div></section>'
}
function legacyDetails(c){return c.legacyReview?.length?'<details class="legacy-review"><summary>이전 버전 검토 기록 ('+c.legacyReview.length+'개) · 재확인 필요</summary>'+note('이전 체크리스트는 항목 순서가 달라졌으므로 새 항목에 자동 반영하지 않았습니다. 아래 기록을 참고하여 재검토하세요.','warn')+'<ul>'+c.legacyReview.map(x=>'<li>'+esc(x.id)+' · '+esc(statusName[x.status]||'미확인')+(x.note?' — '+esc(x.note):'')+'</li>').join('')+'</ul></details>':''}
// ----- 결과 화면: 결론 → 남은 항목 → 이 건의 핵심 → 의견 → 출력 -----
const KEY_RATIO=['minor','install','change','tanktest','complete','usepart','quantity','temporary','manager','prevention','periodic','brigade','inspection'],KEY_GAP=['install','change','complete','quantity','inspection'],KEY_DUTY={manager:['manager'],prevention:['prevention'],periodic:['periodic','regular'],brigade:['brigade']};
// 이 건에서 정해진 값만 보여 준다. 빈 값은 줄을 만들지 않는다.
function caseKeys(c){
 const out=[],put=(k,v)=>{if(v)out.push([k,v])},x=f(c.facility),L=checklist(c);
 if(c.task==='enforce'){put('처분',penaltySummary(c));if(validDate(c.due))put('이행기한',kday(c.due));return out}
 if(isMinor(c)||isSmall(c)){put('저장·취급 방식',placeName(c));put('구분',MINOR_LEVEL[minorLevel(c)]?.[0])}
 if(x)put('시설',x.name+(isTemp(c)&&x.id==='7'?' (컨테이너식)':''));
 if(KEY_RATIO.includes(c.task)){const N=dutyRatio(c).total;if(N)put('배수',prettyNumber(fmt(N,2))+'배')}
 if(x&&new Set(mixItems(c).list.map(m=>m.g)).size>1){const h=c.samePlace==='no'?MIX_TASKS.includes(c.task)&&['다른 장소에 따로 보관']:mixCheck(c)[0]?.h.h.split('\n');if(h)put('혼재',h[0]+(/^함께 저장(할 수 없는| 금지)/.test(h[0])&&h[1]?'. '+h[1]:''))}
 if(isTemp(c)){if(dutyRatio(c).total)put('보유공지',L.find(a=>a.title.includes('배수별 공지'))?.hint.replace(/^.*?: 폭 /,''))}
 else if(KEY_GAP.includes(c.task)&&x&&c.permitMode!=='temp')put('보유공지',gapHint(hintContext(c)));
 for(const id of KEY_DUTY[c.task]||[]){const d=legalDuties(c).find(y=>y.id===id);if(d&&!(id==='regular'&&d.status==='no'))put(d.name,['unknown','conditional'].includes(d.status)&&!d.held?dutyMiss(c,[d]).join(', ')+'을 넣으면 나옵니다':dutyText(d)+' · '+d.why)}
 if(x||!T(c.task).facility){const fee=L.map(a=>a.title==='수수료'?a.hint.split('\n')[0]:a.hint.match(/^수수료 (.+)$/m)?.[1]).find(Boolean);put('수수료',fee)}
 if(isTemp(c)&&periodEnd(c))put('승인기간',kday(c.start)+' ~ '+kday(periodEnd(c)));
 if(!isTemp(c)){const r=caseFiling(c);if(r.date)put('신고·제출 기한',kday(r.date)+' ('+DEADLINES[Number(c.eventType)][0]+')')}
 if(caseProcessOptions(c).length){const d=caseProcessDate(c);if(d)put('민원 처리기한',dueText(d));else out.push(['민원 처리기한',!caseProcessContext(c).procId?'민원 세부 유형 미선택':!c.receipt?'접수일시 미입력':'입력 확인 필요','0'])}
 return out;
}
function resultLeft(c){
 const items=checklist(c).map(a=>{const k=c.checks[a.id]||{};return {a,ch:a.ms&&k.value?{...k,note:['실측 '+k.value+a.ms.u,k.note?.trim()].filter(Boolean).join('. ')}:k}}),by=(...s)=>items.filter(x=>s.includes(x.ch.status||'none')),step=c.task==='enforce';
 const fix=by('fix'),unknown=by('unknown'),reason=isSite(c)?[]:by('na').filter(x=>!x.ch.note?.trim()),none=by('none'),need=blockers(c).filter(x=>!x.startsWith('미확인·보완'));
 return {need,fix,unknown,reason,none,list:[...fix.map(x=>[x,stName(c,'fix'),'bad']),...unknown.map(x=>[x,stName(c,'unknown'),'warn']),...reason.map(x=>[x,'사유 필요','warn']),...none.map(x=>[x,step?'남음':'미확인','warn'])]};
}
// 검토를 마친 뒤 이어지는 일. [할 일, 근거]
const inPay=(x,r)=>['내부 결재: '+x,r],sysIn=(r='P:제9조')=>['소방민원정보시스템에 입력',r],toJudge=(x,r)=>['처분 요청(사법담당자에게): '+x,r];
// 순서와 이름은 업무별 흐름도(work-flow.js)와 맞춘다. 내부 결재의 근거는 서식에 인쇄된 처리절차.
const NEXT_STEPS={
 minor:[['소방검사로 확인한 건이면 결과를 소방민원정보시스템에 입력','P:제9조']],
 minorFixO:[inPay('점검 결과·조치계획','P:제13조'),['사전통지와 의견 검토. 의견제출 기한은 10일 이상, 긴급하면 생략 가능','A:제21·22조'],inPay('명령 내용·이행기한','O:제14조제2항'),['기준에 맞지 않으면 시정보완 명령을 하고 이행 여부 확인','O:제14조제2항'],toJudge('명령을 따르지 않으면 과태료 1차 50만원, 2차 100만원, 3차 이상 200만원','O:제15조'),['같은 수준으로 안전하다고 인정되면 기준을 적용하지 않을 수 있음(기준의 특례)','O:제12조']],
 minorFixN:[inPay('점검 결과·조치계획','P:제13조'),['시설·설비가 기준에 맞지 않으면 기준에 맞게 유지·관리하도록 보완 요구','N:제11조'],toJudge('저장·취급 기준 위반이면 과태료 1차 50만원, 2차 100만원, 3차 이상 200만원','N:제14조제1항'),['고친 내용 확인','N:제11조'],['같은 수준으로 안전하다고 인정되면 기준을 적용하지 않을 수 있음(기준의 특례)','N:제12조']],
 install:[inPay('허가 여부','R:서식 1'),['허가 취지를 문서로 통지하고 소방민원정보시스템에 입력','P:제2조'],['공사를 마치면 완공검사를 받아야 사용할 수 있음을 안내. 지하탱크는 묻기 전에 신청','L:제9조;R:제20조']],
 change:[inPay('허가 여부','R:서식 16'),['허가를 통지할 때 변경공사 중에는 위험물을 저장·취급할 수 없고, 가사용 승인을 신청할 수 있음을 함께 알림','P:제3조'],sysIn()],
 tanktest:[inPay('검사 결과','R:서식 20'),['검사 결과 기준에 적합하면 탱크검사합격확인증 교부','R:제18조'],sysIn()],
 complete:[inPay('검사 결과','R:서식 22'),['합격하면 완공검사합격확인증 교부','P:제2조;R:제19조'],sysIn('P:제8조')],
 usepart:[inPay('승인 여부','R:서식 27'),['가사용 승인 여부를 통지','P:제3조'],sysIn()],
 quantity:[inPay('신고 수리','R:서식 19'),['완공검사합격확인증을 정정해 교부','R:서식 19'],sysIn()],
 succession:[['승계한 날부터 30일을 넘겨 신고했으면 과태료 대상인지 확인','P:제5조;L:제10조·제39조'],inPay('신고 수리','R:서식 28'),['완공검사합격확인증을 정정해 교부','R:서식 28'],sysIn()],
 closure:[inPay('신고 수리','R:서식 29'),['신고서 사본에 수리 사실을 표시해 신고인에게 통보','R:제23조'],sysIn()],
 pause:[inPay('신고 수리','R:서식 29의2'),['신고서 사본에 수리 사실을 표시해 신고인에게 통보','R:제23조의2'],sysIn()],
 resume:[inPay('신고 수리','R:서식 29의2'),['신고를 수리했음을 신고인에게 알림','R:서식 29의2'],sysIn()],
 temporaryO:[inPay('승인 여부','O:제11조'),['별지 제2호서식의 신고증명서 교부','O:제11조제2항'],sysIn()],
 temporaryN:[inPay('승인 여부','N:제10조'),['신청서 사본에 승인 사실을 표시해 신청인에게 통보','N:제10조제2항'],sysIn()],
 manager:[['다른 제조소등에 이미 선임돼 있는지 소방민원정보시스템에서 먼저 확인','P:제8조'],inPay('신고 수리(받는 관서만)','R:서식 32'),['선임신고 내용을 소방민원정보시스템에 입력','P:제8조']],
 prevention:[inPay('수리·반려','R:서식 39'),['수리 결과 통보 후 소방민원정보시스템에 입력','P:제9조']],periodic:[inPay('확인 결과·조치계획','P:제9조'),['점검 결과 처리 후 소방민원정보시스템에 입력','P:제9조']],
 inspection:[['소방검사서 작성(별지 제47호서식)','R:제76조'],inPay('검사 결과·조치계획','P:제13조'),['위법은 아니지만 사고 예방에 지장을 줄 우려가 있으면 행정지도','P:제13조제3항'],['검사 결과를 소방민원정보시스템에 입력','P:제9조']],
 inspectionFix:[['소방검사서를 작성하고 위반이 있으면 현장에서 사본 교부(주행 중인 이동탱크 제외)','R:제76조'],inPay('검사 결과·조치계획','P:제13조'),['위법사항이면 형사입건, 과태료, 행정명령 중 해당하는 조치를 모두 진행','P:제13조제1항'],toJudge('과태료·과징금·벌칙','P:제13조;L:제13조'),['시정명령·사용정지·허가취소는 사전통지 또는 청문을 거쳐 처분','A:제21·22조;L:제29조'],['검사 결과를 소방민원정보시스템에 입력','P:제9조']]
};
function nextSteps(c){const W=resultLeft(c);if(c.task==='inspection'&&!isSmall(c)&&W.fix.length)return NEXT_STEPS.inspectionFix;if((isMinor(c)||isSmall(c))&&W.fix.length)return NEXT_STEPS['minorFix'+(era(c)==='개정'?'N':'O')];if(W.list.length||W.need.length)return [];return NEXT_STEPS[isTemp(c)?'temporary'+(era(c)==='개정'?'N':'O'):c.task]||[]}
const plainTitle=t=>t.replace(/\s*(여부 확인|여부 검토|확인|검토|대조)$/,'');
function fixText(c){
 const W=resultLeft(c),row=(x,i,std)=>[(i+1)+'. '+plainTitle(x.a.title),x.ch.note?.trim()&&'   - 현재 상태: '+x.ch.note.trim().replace(/\n+/g,' '),std&&x.a.hint&&'   - 기준: '+x.a.hint.replace(/\n+/g,' / '),'   - 근거: '+refText(x.a.ref)].filter(Boolean).join('\n');
 return [...(W.fix.length?['다음 사항을 기준에 맞게 보완하시기 바랍니다.','',...W.fix.map((x,i)=>row(x,i,true))]:[]),...(W.unknown.length?[...(W.fix.length?['']:[]),'추가로 확인할 사항','',...W.unknown.map((x,i)=>row(x,i,false))]:[])].join('\n');
}
function resultHead(c){
 const W=resultLeft(c),enf=c.task==='enforce';
 const parts=enf?[W.list.length&&'남은 단계 '+W.list.length+'개']:[W.fix.length&&(isSite(c)?stName(c,'fix')+' ':'보완 ')+W.fix.length+'건',W.unknown.length&&stName(c,'unknown')+' '+W.unknown.length+'건',W.reason.length&&'해당 없음 사유 '+W.reason.length+'건',W.none.length&&(W.list.length===W.none.length?'확인하지 않은 항목 ':'미확인 ')+W.none.length+'개'];
 const left=parts.filter(Boolean).join(' · ');return {left,head:left||(W.need.length?'입력할 내용 '+W.need.length+'개':enf?'모든 단계 완료':isSite(c)?stName(c,'fix')+' 사항 없음':'보완할 사항 없음')};
}
function keyText(c){const W=resultLeft(c);return ['['+T(c.task).name+' 검토 요약] '+c.label,'결과: '+resultHead(c).head,...caseKeys(c).filter(x=>!x[2]).map(([k,v])=>k+': '+v.replace(/\n/g,' / ')),...W.fix.map(x=>(isSite(c)?stName(c,'fix')+': ':'보완: ')+plainTitle(x.a.title)+(x.ch.note?.trim()?' ('+x.ch.note.trim().replace(/\n+/g,' ')+')':'')),...sanctionLines(c).map(x=>'처분: '+x),...(c.notes.trim()?['의견: '+c.notes.trim()]:[]),'기준일: '+kday(c.basis)+' · 실무 참고용'].join('\n')}
function resultBody(c){
 const p=progress(c),W=resultLeft(c),enf=c.task==='enforce',u=enf?'단계':'항목',done=c.status==='검토 기록 완료',count=p.total+'개 '+u;
 const {left,head}=resultHead(c),wait=isSite(c)?p.done<p.total:left,tone=W.fix.length&&!enf?'bad':left||W.need.length?'warn':'good';
 const row=([x,t,k])=>'<li><div><b>'+esc(x.a.title)+'</b>'+badge(t,k)+'</div>'+(x.ch.note?.trim()?'<p>'+esc(x.ch.note)+'</p>':'')+'<button type="button" class="go-check" data-action="check-go" data-id="'+esc(x.a.id)+'" aria-label="'+esc(x.a.title)+' 항목으로 이동">'+u+(enf?'로':'으로')+' 이동 →</button></li>';
 const need=W.need.map(t=>'<li><div><b>'+esc(t)+'</b>'+badge('입력 필요','warn')+'</div><button type="button" class="go-check" data-action="step" data-step="'+(T(c.task).facility&&/유형|지정수량/.test(t)?1:0)+'">입력하러 가기 →</button></li>').join('');
 const cut=W.list.length>8?6:W.list.length,top=W.list.slice(0,cut).map(row).join(''),more=W.list.slice(cut),keys=caseKeys(c),next=nextSteps(c);
 return '<section class="card result-card"><div class="row spread"><h2>검토 결과</h2><span id="recordStatus">'+badge(c.status,done?'good':'blue')+'</span></div>'+
 '<div class="result-head '+tone+'"><strong>'+esc(head)+'</strong><span>'+(p.done===p.total?count+' 모두 '+(enf?'완료':'확인'):count+' 중 '+p.done+'개 '+(enf?'완료':'확인 완료'))+'</span></div>'+
 (need||top?'<ul class="result-list">'+need+top+'</ul>':'')+(more.length?'<details class="result-more"><summary>나머지 '+more.length+'개 보기</summary><ul class="result-list">'+more.map(row).join('')+'</ul></details>':'')+
 sanctionHTML(c)+(next.length?'<h3 class="result-h">다음 할 일</h3><ol class="result-next">'+next.map(([t,ref])=>'<li>'+esc(t)+'<div class="refs">'+refs(ref)+'</div></li>').join('')+'</ol>'+(c.task==='inspection'&&W.fix.length&&(isSmall(c)||!isSite(c)||sanctions(c).free.length)?button('이 위반으로 행정처분 검토 시작','go-enforce'):''):'')+
 (keys.length?'<div class="row spread result-h"><h3>이 건의 핵심</h3>'+button('요약 복사','copy-keys','small')+'</div><dl class="result-keys">'+keys.map(([k,v,step])=>'<div><dt>'+esc(k)+'</dt><dd>'+String(v).split('\n').map(l=>richLine(l)).join('')+(step?' <button type="button" class="go-check" data-action="step" data-step="'+step+'">입력하기 →</button>':'')+'</dd></div>').join('')+'</dl>':'')+
 '<div class="notes-box">'+area('notes','의견 (선택)',c.notes,(isTemp(c)&&c.start&&c.start<REV&&periodEnd(c)>=REV?'승인기간 중 개정 조례 시행('+kday(REV)+'): 종전 조례를 적용한 건임(부칙 제3조)을 적어 두면 좋습니다. ':'판단 근거, 후속조치 등을 적습니다. ')+'개인정보는 적지 마세요.')+'</div>'+
 '<div class="row result-act">'+button(done?'검토 기록 완료됨':'검토 기록 완료','finish',wait||W.need.length||done?'':'primary',wait||W.need.length||done?'disabled':'')+button('검토표 인쇄·PDF','report')+button('엑셀로 받기','report-xlsx')+(!enf&&W.fix.length?button('보완 요청 문장 복사','copy-fix'):'')+'</div>'+
 (!enf&&W.fix.length?'<details class="result-more"><summary>보완 요청 문장 미리보기</summary><pre class="copy-text">'+esc(fixText(c))+'</pre></details>':'')+
 '<details class="result-more"><summary>다른 형식으로 저장</summary><div class="row topgap">'+button('검토표 TXT','report-txt')+(!enf&&(W.fix.length||W.unknown.length)?button('보완사항 TXT','fix-txt'):'')+'</div></details>'+
 '<p class="muted result-foot">실무 검토용 초안이며 공식 신청서·처분서·승인서를 대신하지 않습니다.</p></section>'}
function timingSignature(c){return eligibleEvents(c).join(',')+'|'+caseProcessOptions(c).map(p=>p.id).join(',')}
function refreshTiming(c){const el=$('#caseTiming');if(!el)return;const sig=timingSignature(c);if(el.dataset?.signature!==sig){el.innerHTML=caseDeadlinePanel(c);if(el.dataset)el.dataset.signature=sig;bindFields(c,el)}}
function refreshDuty(c){
 if($('#mixResult'))$('#mixResult').innerHTML=mixPanel(c);
 if($('#minorResult'))$('#minorResult').innerHTML=minorVerdict(c);
 if($('#dutyBasis'))$('#dutyBasis').innerHTML=dutyBasis(c);
 const dr=dutyRatio(c),l=liquidVolume(c,dr),h=$('#liquidHint'),v=$('#liquidAuto'),iv=$('#siteIVAuto');
 if(v)v.value=l.value===null?'':prettyNumber(fmt(l.value));
 if(h)h.textContent=liquidHint(c,l,dr);
 if(iv){const n=facilityIVRatio(dr);iv.value=n===null?'':prettyNumber(fmt(n))}

 if($('#dutyResult')){const el=$('#dutyResult'),open=el.querySelector?.('.excluded-duties')?.open;el.innerHTML=dutyOverview(c,false);if(open&&el.querySelector?.('.excluded-duties'))el.querySelector('.excluded-duties').open=true}
 if($('#calcRoute'))$('#calcRoute').innerHTML=route(c);
 if(c.id!=='standalone')refreshTiming(c)
}
function refreshBasic(c){refreshProgress(c);refreshDuty(c);if($('#periodEnd'))$('#periodEnd').value=periodEnd(c)||'—';if($('#filingCase'))$('#filingCase').innerHTML=filingResultHTML(caseFiling(c),c.eventType);if($('#processingCase'))$('#processingCase').innerHTML=processResultHTML(caseProcessContext(c),c.task);if($('#basicDateMessage'))$('#basicDateMessage').innerHTML=note(dateMessage(c),'warn');if($('#penaltyBox'))$('#penaltyBox').innerHTML=penaltyBox(c);if($('#tempNotice'))$('#tempNotice').innerHTML=tempBanner(c);if($('#basisMessage'))$('#basisMessage').textContent=dateMessage(c);if($('#basisLabel'))$('#basisLabel').textContent='기준일 '+(c.basis||'미정')+' · '+era(c)+' 조례';if($('#basisRefs')&&T(c.task))$('#basisRefs').innerHTML=refs(legalRefs(c,T(c.task)));if($('#recordStatus'))$('#recordStatus').innerHTML=badge(c.status,c.status==='검토 기록 완료'?'good':'blue')}
function bindFields(c,root=main){if(root===main)bindConds(c);root.querySelectorAll('[data-field]').forEach(el=>{const k=el.dataset.field;if(el.tagName==='SELECT'){el.addEventListener('change',()=>{setField(c,k,el.value);render()})}else{el.addEventListener('input',()=>{setField(c,k,el.value);refreshBasic(c)});if(['manualDays','actualDays'].includes(k))el.addEventListener('change',()=>render())}})}
function bindMaterials(c){main.querySelectorAll('[data-pack]').forEach(el=>el.addEventListener('input',()=>{
 const {i,j,pack}=el.dataset,r=c.materials[i],p=r?.packs?.[j],q=main.querySelector('[data-mat=q][data-i="'+i+'"]');if(!p)return;p[pack]=el.value;
 main.querySelector('[data-packsum="'+i+'-'+j+'"]').textContent=packSum(p,material(r.mid)?.units||'');q.value=packQty(r.packs);q.dispatchEvent(new Event('input',{bubbles:true}));
 }));main.querySelectorAll('[data-mat]').forEach(el=>{el.addEventListener(el.dataset.mat==='q'?'input':'change',()=>{const r=c.materials[Number(el.dataset.i)],k=el.dataset.mat;if(!r)return;if(k==='mid'){r.mid=el.value;const m=material(r.mid);r.d=m?.options.length===1?String(matOptions(m,lawDate(c))[0]):'';r.confirm=false;delete r.mix}else if(k==='confirm')r.confirm=el.checked;else {r[k]=el.value;if(k==='d')r.confirm=false}syncTiming(c);resetChecks(c);if(k==='mid'||k==='d')render();else {if($('#ratioResult'))$('#ratioResult').innerHTML=ratioResult(c);refreshDuty(c);refreshProgress(c)}})})}
function refreshProgress(c){if(!$('#pvalue')||c.id==='standalone')return;const p=progress(c);$('#pvalue').textContent=p.pct+'%';$('#pbar').style.width=p.pct+'%';$('#pdone').textContent=p.done+' / '+p.total;if($('#pfix')){$('#pfix').textContent=p.fix;$('#punknown').textContent=p.unknown}if($('#recordStatus'))$('#recordStatus').innerHTML=badge(c.status,c.status==='검토 기록 완료'?'good':'blue')}
function bindChecks(c){main.querySelectorAll('[data-check]').forEach(b=>{const checkbox=b.type==='checkbox';b.addEventListener(checkbox?'change':'click',()=>{
 const id=b.dataset.check,now=c.checks[id]?.status,st=checkbox?(b.checked?'ok':'none'):isSite(c)&&now===b.dataset.state?'none':b.dataset.state;
 if(!c.checks[id])c.checks[id]={status:'none',note:''};c.checks[id].status=st;delete c.checks[id].was;delete c.checks[id].sig;delete c.checks[id].law;stampChecks(c);b.closest('.check')?.querySelector('.site-again')?.remove();c.status='진행 중';mark();
 b.closest('.flowstep')?.classList.toggle('done',st==='ok');const group=b.closest('.checkstatus');group.querySelectorAll('[data-check]').forEach(x=>{const v=x.dataset.state===st;if(x.type==='checkbox'){x.checked=v;x.closest('label').classList.toggle('on',v)}else{x.classList.toggle('on',v);x.setAttribute('aria-pressed',String(v))}});const more=group.querySelector('.check-more');if(more&&st==='ok'&&!c.checks[id].note?.trim()){more.hidden=true;group.querySelector('.check-toggle')?.setAttribute('aria-expanded','false')}refreshProgress(c);
 })});if(isSite(c)){
  const paint=()=>{$('#siteTabs').innerHTML=siteTabs(c);$('#siteBad').innerHTML=siteBad(c)};
  main.querySelectorAll('.site-item').forEach(it=>{it.addEventListener('click',e=>{if(!e.target.closest('[data-check]'))return;const id=e.target.closest('[data-check]').dataset.check,n=it.querySelector('textarea');it.querySelector('.site-again')?.remove();if(c.checks[id]?.status==='fix'){n.hidden=false;it.querySelector('[data-action=site-memo]')?.remove()}paint()});it.querySelector('textarea').addEventListener('input',()=>setTimeout(paint))});
  main.querySelectorAll('[data-measure]').forEach(el=>el.addEventListener('input',()=>{const id=el.dataset.measure,a=siteItems(c).find(x=>x.id===id),r=measure(a.ms,el.value),k=c.checks[id]||={status:'none',note:''},it=el.closest('.site-item'),v=it.querySelector('.site-verdict');k.value=el.value.trim();if(!k.value)delete k.value;k.status=r?.ok===true?'ok':r?.ok===false?'fix':'none';c.status='진행 중';mark();v.textContent=r?.text||'';v.className='site-verdict'+(r?.ok===true?' good':r?.ok===false?' bad':'');it.querySelectorAll('[data-check]').forEach(x=>{const on=x.dataset.state===k.status;x.classList.toggle('on',on);x.setAttribute('aria-pressed',String(on))});if(k.status==='fix'){it.querySelector('textarea').hidden=false;it.querySelector('[data-action=site-memo]')?.remove()}it.querySelector('.site-again')?.remove();refreshProgress(c);paint()}));
 }
 main.querySelectorAll('[data-checknote]').forEach(el=>el.addEventListener('input',()=>{const id=el.dataset.checknote;if(!c.checks[id])c.checks[id]={status:'none',note:''};c.checks[id].note=el.value;c.status='진행 중';mark();refreshProgress(c)}))}
function prevention(c,facId,gen){const [status,why]=preventionDuty({...c,gen:gen??c.gen},facId,dutyRatio(c));return (status==='yes'?'대상 후보':status==='no'?'비대상':'조건 입력')+' · '+why}
function periodic(c,facId,gen,buried){const d=legalDuties({...c,facility:facId,gen:gen??c.gen,buried:buried??c.buried},facId).find(x=>x.id==='periodic');return d?(d.status==='yes'?'정기점검 대상 후보':DUTY_TEXT[d.status])+' · '+d.why:'시설 유형 선택 필요'}
function liquidHint(c,l,dr=dutyRatio(c)){
 if(l.value!==null)return l.source+' · '+prettyNumber(fmt(l.value))+' L'+(c.liquid?' (직접 확인값 우선)':' (자동 연동)');
 if(!c.liquid&&dr.r&&dr.r.items.some(i=>i.m.units==='L')){const sum=dr.r.items.filter(i=>i.m.units==='L').reduce((a,i)=>add(a,dec(i.q)),integer(0));return 'L 단위 품목 소계 '+prettyNumber(fmt(sum))+' L · 탱크 1기 용량을 직접 입력하세요'}
 return l.source;
}
// 현장점검 건. 점검 대상은 1단계에서 고른다(위험물 업무판단 화면은 해당 없음).
const inSite=c=>c.task==='inspection'&&c.id!=='standalone';
function dutyFields(c,includeFacility=false){
 const id=c.facility||'',x=f(id),temp=isTemp(c);let a='';
 if(!temp&&!inSite(c)&&showField(c,'permitMode'))a+=select('permitMode','시설 운영·허가 구분',c.permitMode||'permitted',[['permitted','허가받은 제조소등'],['exempt','허가가 필요 없는 시설 (위험물관리법 제6조제3항)'],['temp','임시저장 승인시설'],['unknown','미확인']]);
 if(includeFacility)a+=select('facility','제조소등 유형',id,facilityOptions(c));
 if(!x||temp)return a+condFields(c);
 if(!c.materials?.length)a+=field('manualRatio','허가대장 최대 지정수량 배수 (품목 미입력 시)',c.manualRatio||'','text','inputmode="decimal" maxlength="20" placeholder="예: 200"');
 if(c.permitMode==='temp')return a;
 if((inTask(c)&&c.task==='complete'?['1','13']:['1','10','13']).includes(id)&&showField(c,'buried'))a+=select('buried','지하 매설 취급탱크 여부',c.buried||'',[['yes','있음'],['no','없음'],['unknown','미확인']]);
 if(id==='13'&&showField(c,'gen'))a+=select('gen','일반취급소 취급형태',c.gen||'',[['burner','보일러·버너 등 소비'],['fill','용기 소분·차량탱크 주입'],['hydraulic','유압·윤활유 순환'],['mine','광산안전법 적용'],['other','기타 일반취급'],['unknown','미확인']]);
 if(id==='3'&&showField(c,'liquid')){
  const l=liquidVolume(c,dutyRatio(c));
  a+='<label class="field wide">탱크 1기 저장용량 (L) · 적용값<input id="liquidAuto" readonly aria-readonly="true" placeholder="최대수량 확인 필요" value="'+esc(l.value===null?'':prettyNumber(fmt(l.value)))+'"><small id="liquidHint">'+esc(liquidHint(c,l))+'</small></label>'+
  '<details class="manual-override" '+(c.liquid?'open':'')+'><summary>탱크 1기 용량 직접 입력 (탱크가 여러 기이면 필수)</summary>'+field('liquid','가장 큰 탱크 1기의 허가용량 (L)',c.liquid||'','text','inputmode="decimal" maxlength="20" placeholder="입력 시 자동값보다 우선"')+'</details>';
 }
 if(['1','3','13'].includes(id)&&showField(c,'siteIV')){
  const local=facilityIVRatio(dutyRatio(c));
  a+='<label class="field wide">현재 시설 제4류 배수 · 자동 연동<input id="siteIVAuto" readonly aria-readonly="true" placeholder="품목·최대수량 확인 필요" value="'+esc(local===null?'':prettyNumber(fmt(local)))+'"><small>현재 시설의 산출값이며 사업소 전체 합계와 구분합니다.</small></label>'+
  field('siteIV',id==='3'?'사업소 옥외탱크 제4류 합계 배수 (직접 확인)':'사업소 제조소·일반취급소 제4류 합계 배수 (직접 확인)',c.siteIV||'','text','inputmode="decimal" maxlength="20" placeholder="사업소 전체 적격 시설 합계 확인 후 입력"');
 }

 return a+condFields(c);
}
// 허가 없이 저장·취급하는 곳: 배수로 허가 대상인지 먼저 가른다.
const modeButton=m=>'<div class="row topgap">'+button(m==='minor'?'소량위험물 점검으로 바꾸기':'무허가 점검으로 바꾸기','site-mode','small','data-mode="'+m+'"')+'</div>';
function illegalVerdict(c){const r=ratio(c);if(!r.ok||cmp(r.total,integer(0))<=0)return note('품목과 수량을 넣으면 허가 대상 수량인지 표시됩니다.');
 return cmp(r.total,integer(1))>=0?'<div class="result-head bad"><strong>허가 대상 수량</strong><span>허가나 임시저장 승인 없이 저장·취급하면 위반입니다.</span></div><div class="refs">'+refs('L:제5조제1항;L:제6조제1항')+'</div>':'<div class="result-head warn"><strong>지정수량 미만</strong><span>무허가 위반이 아닙니다. 경기도 조례의 소량위험물 기준으로 점검하세요.</span></div>'+modeButton('minor')}
// 점검 대상만 바꾼다. 품목과 메모는 그대로 둔다.
function siteMode(c,m){setField(c,'permitMode',m);state.step=1;render();window.scrollTo({top:0,behavior:'instant'});toast(m==='minor'?'소량위험물 점검으로 바꿨습니다. 저장·취급 방식을 고르세요.':'무허가 점검으로 바꿨습니다.')}
// 판정하지 못한 의무는 목록에 늘어놓지 않고, 넣어야 할 조건만 알린다.
const dutyMissText=a=>a.length?'<p class="cond-miss"><b>아직 넣지 않은 조건</b><span>'+a.map(esc).join(', ')+'</span><small>넣으면 대상인 의무만 더 나옵니다.</small></p>':'';
function dutyOverview(c,actions){
 if(isIllegal(c))return illegalVerdict(c);
 const ds=legalDuties(c),dr=dutyRatio(c);if(!ds.length)return note('제조소등 유형을 선택하면 법정 의무 여부와 해당 조건이 표시됩니다.');
 const yes=ds.filter(d=>d.status==='yes'),unknown=ds.filter(d=>d.held),miss=dutyMiss(c,ds),no=ds.filter(d=>d.status==='no');
 const row=d=>'<div class="duty-row"><div class="row spread"><strong>'+esc(d.name)+'</strong>'+badge(dutyText(d),d.status==='yes'?'good':d.status==='no'?'':'warn')+'</div><p>'+esc(d.why)+'</p><div class="refs">'+refs(d.ref)+'</div>'+(d.id==='maintenance'?needsBlock(c):'')+'</div>';
 if(inTask(c)){
  const rows=taskDutyRows(c),miss=dutyMiss(c,legalDuties(c).filter(d=>TASK_DUTY[c.task].includes(d.id)));
  return '<div class="duty-overview topgap">'+(TASK_DUTY[c.task].length?futureImpact(c,TASK_DUTY[c.task]):'')+rows.map(d=>'<div class="duty-row"><div class="row spread"><strong>'+esc(d.name)+'</strong>'+badge(d.label,d.status==='yes'?'good':d.status==='no'?'':'warn')+'</div><p>'+esc(d.why)+'</p><div class="refs">'+refs(d.ref)+'</div></div>').join('')+dutyMissText(miss)+(TASK_NEEDS.includes(c.task)?needsBlock(c):'')+'</div>';
 }
 return '<div class="duty-overview topgap"><div class="row spread"><h3>시설별 법정의무</h3>'+badge('대상 '+yes.length+(unknown.length?' · 원문 확인 '+unknown.length:''),'blue')+'</div>'+
 '<p class="muted duty-sub">'+(validDate(c.basis)?kday(c.basis):'오늘('+kday(TODAY())+')')+' 시행 기준 · 허가대장상 최대수량 기준. 사업소 합산·특례·법령 적용일을 확인하세요.</p>'+
 (dr.total!==null&&cmp(dr.total,integer(1))<0?note('1배 미만 입력: 허가시설 여부 및 최대 허가량인지 재확인하세요. 실제 재고량으로 법정 의무를 면제하지 않습니다.','warn')+(inSite(c)?modeButton('minor'):''):'')+
 dutyMissText(miss)+
 futureImpact(c)+(inSite(c)?'<details class="excluded-duties"><summary>해당 의무 '+(yes.length+unknown.length)+'개 · 근거 보기</summary>'+yes.map(row).join('')+unknown.map(row).join('')+'</details>':yes.map(row).join('')+unknown.map(row).join(''))+(no.length?'<details class="excluded-duties"><summary>비대상 '+no.length+'개 · 근거 보기</summary>'+no.map(row).join('')+'</details>':'')+'</div>';
}
function copyDutyContext(from,to){
 for(const k of DUTY_FIELDS)if(k!=='facility')to[k]=from[k]||'';to.cond={...from.cond};
 if(['install','change'].includes(to.task)&&to.permitMode==='temp'||['none','minor'].includes(to.permitMode)&&to.task!=='inspection')to.permitMode='permitted';
 if(validDate(from.basis))to.basis=from.basis;
 if((T(to.task)?.facility||to.task==='education')&&facilityOptions(to).some(x=>x[0]===from.facility))to.facility=from.facility;
 if(['install','change'].includes(to.task))to.procId=defaultProc(to.task,to.facility);
 to.materials=JSON.parse(JSON.stringify(from.materials||[]));to.samePlace=from.samePlace||'';
 if(to.task==='periodic'&&dutyStatus(to,'regular')==='yes'&&dutyStatus(to,'periodic')!=='yes')to.procId='periodicChange';
 if(isTemp(to)||isTemp(from)&&to.task==='inspection')to.permitMode='temp';
 if(to.task==='inspection'&&to.permitMode==='temp')to.eventType='';
}
function toolsView(){const o=state.toolValues,tab=state.tools;let html=head('실무 계산기','신고·처리기한, 지정수량 배수, 임시저장 종료일, 혼재 여부와 이격거리를 계산합니다.')+'<div class="tooltabs tool-modes">'+[['deadline','신고·제출 기한'],['processing','민원 처리기한'],['ratio','지정수량 배수'],['temp','임시저장 기간'],['mix','혼재·이격거리']].map(([k,t])=>button(t,'tool-tab',tab===k?'on':'','data-tab="'+k+'"')).join('')+'</div>';
if(tab==='ratio')html+='<div class="workspace single"><div class="stack">'+calcBody(state.standalone,false,false)+'<div class="row">'+button('시설 의무까지 이어서 판단','go-calc')+'</div></div></div>';
if(tab==='mix')html+='<div class="workspace single"><div class="stack">'+mixTool(state.standalone)+'</div></div>';
if(tab==='deadline'){const idx=o.deadline||'2',d=DEADLINES[Number(idx)],r=filingCalc(idx,o.date||'',o.midnight==='yes',o.holidays);html+='<div class="workspace single"><section class="card deadline-panel"><h2>민원인의 신고·제출기한</h2><div class="formgrid"><label class="field wide">업무<select data-tool="deadline">'+DEADLINES.map((a,i)=>'<option value="'+i+'" '+(String(i)===idx?'selected':'')+'>'+esc(a[0]+' · '+filingText(i,o.date))+'</option>').join('')+'</select></label><label class="field">'+d[3]+'<input type="date" data-tool="date" value="'+esc(o.date||'')+'"></label>'+(d[1]>0?'<label class="field">기산점<select data-tool="midnight"><option value="no">일반 (초일 불산입)</option><option value="yes" '+(o.midnight==='yes'?'selected':'')+'>오전 0시 시작 확인 (초일 산입)</option></select></label>':'')+'</div>'+filingResultHTML(r,idx)+holidayField(o,'data-tool')+note('도달·접수 여부 및 개별 특칙 확인. 예정일 전 신고는 법정 선행기간을 보전하도록 휴일이면 직전 근무일을 권장합니다.','warn')+'</section></div>'}
if(tab==='temp'){html+='<div class="workspace single"><section class="card deadline-panel"><h2>임시저장 승인기간</h2><div class="formgrid"><label class="field">시작일<input type="date" data-tool="start" value="'+esc(o.start||'')+'"></label><label class="field">기간(일)<input type="number" min="1" max="'+val('temp',o.start)+'" data-tool="period" value="'+esc(o.period||'')+'"></label></div><div class="date-result"><span class="result-eyebrow">종료일 · 시작일 포함 · 주말/공휴일 포함 · 말일 순연 없음</span><div class="bigvalue">'+esc(periodEnd(o)||'—')+'</div><p>'+refs('L:제5조제2항제1호')+'</p></div>'+note('승인된 사용 가능 기간은 신고기한과 다릅니다. 1~'+val('temp',o.start)+'일, 반복승인·조례 경과조치 별도 확인.','warn')+'</section></div>'}
if(tab==='processing'){html+='<div class="workspace"><section class="card deadline-panel"><h2>접수한 민원의 처리기한</h2>'+procFields(o,null,'tool')+processResultHTML(o,null)+holidayField(o,'data-tool')+processingNote()+'</section><section class="card"><h2>처리기간 기준표</h2><p class="muted">서식별 조건 및 공식 처리기간</p><div class="proc-list">'+PROCESS.map(p=>'<div class="proc-row"><span>'+esc(p.label)+'</span><strong>'+esc(processLabel(p))+'</strong><div>'+(p.url?directLink(p.source,p.url)+lawMark('R',formPart(p.source)):esc(p.source||''))+'</div></div>').join('')+'</div></section></div>'}
main.innerHTML=html;main.querySelectorAll('[data-tool]').forEach(e=>e.addEventListener('change',()=>{o[e.dataset.tool]=e.value;render()}));if(tab==='ratio'||tab==='mix'){bindFields(state.standalone);bindMaterials(state.standalone)}}
function enforceReference(open=false){return '<details class="reference-details"'+(open?' open':'')+'><summary>처분 종류별 법령 원문</summary><div class="list">'+[['허가 취소·사용정지','L:제12조;R:제25조·별표 2'],['과징금처분','L:제13조;R:제26·27조'],['시정명령','L:제11조의2·제14조·제17조·제23~27조;P:제13조'],['과태료','L:제39조;E:제23조'],['벌칙','L:제33~38조'],['청문','L:제29조;A:제21·22조']].map(([x,r])=>'<div class="listentry"><div><h3>'+x+'</h3>'+refs(r)+'</div></div>').join('')+'</div>'+note('과태료 금액, 처분 차수·기간 및 청문 필요 여부는 위반행위 당시 법령과 각 처분절차 특례를 별도 대조해야 합니다.','warn')+'</details>'}
function lawHistory(){const a=[...LAW_DATA.changes].reverse();return a.length?'<ul class="lawlist">'+a.map(changeRow).join('')+'</ul>':'<p>앱 기준일 이후 확인된 개정이 없습니다.</p>'}
function sources(){main.innerHTML=head('개정 내역','바뀐 법령과 시행일, 앱에 반영된 내용을 봅니다.')+lawSchedule()+compareView()+'<section class="card topgap" id="lawHistory"><h2>개정 내역과 자동 반영</h2><p class="muted">'+(LAW_DATA.checkedAt?'국가법령정보센터 자동 점검: '+kday(LAW_DATA.checkedAt):'')+'</p>'+lawHistory()+(lawStale()?note(lawStale(),'warn'):'')+note('배수·용량·기한처럼 숫자가 바뀐 개정은 시행일부터 새 값으로 판정합니다. 조문 구조가 바뀐 개정은 시행일부터 해당 판정을 보류하고 「원문 확인」으로 표시합니다. 판정은 검토 건의 적용 기준일을 따르며 경과조치는 부칙에서 확인하세요.')+'<h3 class="topgap">인터넷이 막힌 PC</h3><p>다른 기기에서 받은 법령 자료 파일을 열면 최신 기준이 반영됩니다. 검토 기록은 그대로입니다.</p><label class="btn small file">법령 자료 파일 열기<input type="file" accept=".json,application/json" id="import"></label></section><section class="card topgap"><h2>법령 원문</h2><p>조문·별표·서식 원문과 단어 검색은 「법령 찾기」에 있습니다.</p>'+button('법령 찾기 열기','go-lawfind')+'</section><section class="card topgap"><h2>기간 산정 자료</h2><p>'+HOLIDAY_URLS.map(([name,url])=>directLink(name,url)).join('')+'</p><p>2026~2027년 공식 달력, 2028년은 추정값. 임시공휴일은 직접 추가. 법령은 해당 조문·별표·서식이 열리고, 조례와 훈령은 전문이 열립니다. 항·호는 링크 이름으로 확인하세요.</p><h2 class="topgap">검증 및 데이터 정책</h2><p>기준일: 2026. 12. 23. 국가법령정보센터에서 위험물관리법 제5조, 위험물관리법 시행령 제3·15조, 위험물관리법 시행규칙 제6조, 경기도 조례 시행일·제10조 등 핵심 근거를 확인하였으며, 나머지는 첨부 제공 법령 데이터와 실무 검토 항목을 연결했습니다.</p><p>지정수량표: 본부 파일에 수록된 위험물관리법 시행령 별표 1(2026. 7. 1. 시행본) 데이터와 공식 별표를 참조. 복수 후보값은 선택하고 성상 근거 확인을 요구합니다.</p><p>본 시스템은 공식 행정 시스템이 아니며, 정밀한 공개 법령 원문 대조·관서별 검증 전까지 보조적 검토용으로 사용하세요. 기관 서버, 사용자 인증, 전자결재 연동은 제공하지 않습니다.</p><p>기록은 이 기기의 브라우저에만 자동 저장되고 외부로 전송되지 않습니다. 이용 현황 집계를 위해 방문 수, 무작위 기기 번호, 접속 시각만 보냅니다. 브라우저 데이터를 지우면 사라지므로 필요한 결과는 인쇄하거나 엑셀로 받아 두세요. 공용 PC에서는 사용 후 업무 검토에서 전체 삭제하세요. 저장 내용은 암호화되지 않습니다. 개인정보·비밀정보·시설 상세도면을 입력하지 마세요.</p></section>'}
function reportRows(c){return checklist(c).map(a=>{const k=c.checks[a.id]||{};return {a:a.stage===undefined?a:{...a,group:(a.stage?'현장':'서류')+' · '+a.group},st:k.status||'none',memo:[k.value&&a.ms?'실측 '+k.value+a.ms.u:'',k.note||''].filter(Boolean).join('. ')}})}
function report(c){const {r,p,t,bl}=resultSummary(c);return '<div class="row print-actions">'+button('검토 화면으로','step','','data-step="3"')+button('인쇄 / PDF 저장','print','primary')+button('TXT 다운로드','report-txt')+button('엑셀로 받기','report-xlsx')+'</div><article class="paper"><h1>위험물 '+esc(t.name)+' 검토 기록</h1><p class="muted">실무 참고용 초안 · 공식 처분 또는 허가 결과 아님 · 앱 V'+APP_VERSION+'</p><div class="tablewrap"><table class="table"><tbody>'+[['검토명',c.label],['기준일',c.basis],[isMinor(c)||isSmall(c)?'저장·취급 방식':'시설 유형',(isMinor(c)||isSmall(c)?placeName(c):f(c.facility)?.name)||'미지정'],...(c.task==='enforce'?[['처분 검토',penaltySummary(c)]]:[]),['검토 상태',c.status],['기간',isTemp(c)?(c.start||'—')+' ~ '+(periodEnd(c)||'—'):'—'],['신고·승인 기한',deadlineFor(c)||'—'],['민원 접수일시',c.receipt||'—'],...(caseProcessOptions(c).length?[['민원 처리기간',caseProcessLabel(c)]]:[]),['민원 처리기한',caseProcessDate(c)||'—'],...(caseProcessDate(c)||deadlineFor(c)?[['기간 계산 조건', (c.midnight==='yes'?'초일 산입 선택':'기산일 일반')+' / 확인 제외·연장 '+(c.adjust||'0')+' / 추가휴일 '+(c.holidays||'없음')]]:[]),['합산 배수',ratioLabel(r)],['검토 완료',p.done+'/'+p.total],['상세 조건',c.facts||'—']].filter(x=>x[1]!=='—').map(([a,b])=>'<tr><th>'+esc(a)+'</th><td>'+esc(b)+'</td></tr>').join('')+'</tbody></table></div><p>근거: '+refs(legalRefs(c,t))+'</p>'+note(bl.length?'미완료 사항: '+bl.join(' / '):'생성된 체크리스트 확인 기록 완료. 승인·처분 최종판정 아님.',bl.length?'warn':'good')+
(r.ok?'<h2>위험물 품목</h2><table class="table"><thead><tr><th>품명</th><th>최대량</th><th>지정수량</th><th>배수</th></tr></thead><tbody>'+r.items.map(x=>'<tr><td>'+esc(x.m.group+' '+x.m.name)+'</td><td>'+esc(x.q+' '+x.m.units)+(x.pack?'<br><small>'+esc(x.pack)+'</small>':'')+'</td><td>'+x.d+'</td><td>'+esc(fmt(x.v))+'</td></tr>').join('')+'</tbody></table>':'')+
'<h2>'+(c.task==='enforce'?'업무 진행 순서':'세부 검토 항목')+'</h2><div class="tablewrap"><table class="table report-items"><thead><tr><th>영역</th><th>검토사항 / 근거</th><th>상태</th><th>메모</th></tr></thead><tbody>'+reportRows(c).map(x=>'<tr><td>'+esc(x.a.group)+'</td><td><b>'+esc(x.a.title)+'</b>'+hintHTML(x.a.hint,'report-hint')+'<div>'+refs(x.a.ref)+'</div></td><td>'+esc(stName(c,x.st))+'</td><td>'+esc(x.memo)+'</td></tr>').join('')+'</tbody></table></div>'+(sanctions(c).list.length?'<h2>적용할 처분</h2><div class="tablewrap"><table class="table report-items"><thead><tr><th>종류</th><th>위반 / 근거</th><th>처분 내용</th><th>위반 항목</th></tr></thead><tbody>'+sanctions(c).list.map(({V,from})=>'<tr><td>'+esc(V.kind)+'</td><td><b>'+esc(V.name)+'</b><div>'+refs(V.ref)+'</div></td><td>'+sanctionSteps(V).map(esc).join('<br>')+'</td><td>'+esc(from.join(', '))+'</td></tr>').join('')+'</tbody></table></div>':'')+'<h2>종합 의견</h2><p style="white-space:pre-wrap">'+esc(c.notes||'작성하지 않음')+'</p><p class="muted">최신 원문·부칙·권한 및 공식 서식과 대조 후 사용. 기간은 입력한 기준·정식 접수시각·공휴일 자료에 따른 보조 산정값.</p></article>'}
function download(name,data,type){const u=URL.createObjectURL(new Blob([data],{type})),a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1500)}
function txtReport(c){let x=resultSummary(c);return [T(c.task).name+' 검토 기록 (비공식)', '기준일: '+c.basis,'검토명: '+c.label,'시설: '+((isMinor(c)||isSmall(c)?placeName(c):f(c.facility)?.name)||'미지정'),...(c.task==='enforce'?['처분 검토: '+penaltySummary(c)]:[]),'합산 배수: '+ratioLabel(x.r),'신고·승인 기한: '+(deadlineFor(c)||'미입력'),'민원 처리기간: '+caseProcessLabel(c),'민원 접수일시: '+(c.receipt||'미입력'),'민원 처리기한: '+(caseProcessDate(c)||'미입력'),'확인된 제외·연장량: '+(c.adjust||'0'),'추가 휴일: '+(c.holidays||'없음'),'검토 상태: '+c.status,'미완료: '+x.bl.join(' / '),'업무 근거: '+refText(legalRefs(c,x.t)),'상세 조건: '+c.facts, ...reportRows(c).map(({a,st,memo})=>'['+stName(c,st)+'] '+a.title+' | '+refText(a.ref)+' | '+memo+(a.hint?'\n   '+a.hint.replace(/\n/g,'\n   '):'')),...sanctionLines(c).map(x=>'처분: '+x),'종합의견: '+c.notes,'법정 기준 원문·부칙·공식 서식 대조 후 사용.'].join('\n')}
const scrub=(s,n)=>typeof s==='string'?s.slice(0,n):'';
function sanitizeCase(raw,standalone=false,legacy=false){if(raw&&Object.hasOwn(OLD_DISPOSITION,raw.disposition||'-'))raw={...raw,disposition:OLD_DISPOSITION[raw.disposition]};if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('잘못된 검토 건');if(!standalone&&!T(raw.task))throw Error('지원하지 않는 업무 유형');let c=standalone?{id:'standalone',materials:[],samePlace:'',checks:{}}:makeCase(raw.task);if(!standalone&&/^[a-z0-9]{8,40}$/.test(raw.id||''))c.id=raw.id;if(!standalone){for(const [k,n] of Object.entries({label:50,facts:1000,notes:1000,previousQty:30,period:3,extension:20,exception:20,disposition:50,actualDays:3,manualDays:3,manualRef:250,adjust:4,holidays:500,procId:40})){c[k]=scrub(raw[k],n)}if(MINOR_PLACES.some(p=>p[0]===raw.minorPlace))c.minorPlace=raw.minorPlace;if(['old','new'].includes(raw.minorBuilt))c.minorBuilt=raw.minorBuilt;c.minorTank=scrub(raw.minorTank,10);c.minorOther=scrub(raw.minorOther,60);c.minorWork=worksOf({minorWork:scrub(raw.minorWork,80)}).join(',');for(const k of ['basis','start','previousDate','eventDate','created','due'])c[k]=validDate(raw[k])?raw[k]:'';c.facility=facilityOptions(c).some(a=>a[0]===raw.facility)?raw.facility:'';if(!PENALTY_KINDS.some(k=>k[0]===c.disposition))c.disposition='';if(violationsFor(c).some(v=>v.k===raw.violation)){c.violation=raw.violation;c.degree=['1','2','3','4'].includes(raw.degree)?raw.degree:''}c.midnight=raw.midnight==='yes'?'yes':'no';c.receipt=validReceipt(raw.receipt)?raw.receipt:'';c.eventType=typeof raw.eventType==='string'&&/^\d$/.test(raw.eventType)&&DEADLINES[Number(raw.eventType)]?raw.eventType:'';c.status='진행 중'}for(const k of ['manualRatio','liquid','siteIV'])c[k]=scrub(raw[k],20);
 c.buried=['yes','no','unknown'].includes(raw.buried)?raw.buried:'';
 c.cond=Object.fromEntries(Object.entries(raw.cond&&typeof raw.cond==='object'&&!Array.isArray(raw.cond)?raw.cond:{}).filter(([k,v])=>/^[a-zA-Z0-9]{2,8}$/.test(k)&&typeof v==='string'&&(/^[a-z]{1,8}$/.test(v)||/^[\d.,]{1,12}$/.test(v))).slice(0,30));
 c.gen=['burner','fill','hydraulic','mine','other','unknown'].includes(raw.gen)?raw.gen:'';
 c.permitMode=['permitted','exempt','temp','unknown'].includes(raw.permitMode)||['none','minor'].includes(raw.permitMode)&&c.task==='inspection'?raw.permitMode:'permitted';
 if(standalone&&validDate(raw.basis))c.basis=raw.basis;if(standalone)c.facility=FACILITIES.some(x=>x.id===raw.facility)?raw.facility:'';
 c.samePlace=['yes','no','unknown'].includes(raw.samePlace)?raw.samePlace:'';if(!Array.isArray(raw.materials)||raw.materials.length>100)throw Error('품목 데이터 범위 오류');c.materials=raw.materials.map(z=>{if(!z||typeof z!=='object')throw Error('품목 오류');const m=material(z.mid);return{mid:m?.id||'',d:m&&(m.options.length===1?/^\d{1,9}$/.test(String(z.d)):m.options.includes(Number(z.d)))?String(z.d):'',q:scrub(z.q,20),confirm:z.confirm===true,...packsOf(z),...(['yes','no','p','al','n','o'].includes(z.mix)?{mix:z.mix}:{})}});if(!standalone){
 const archive=Array.isArray(raw.legacyReview)?raw.legacyReview:[];c.legacyReview=archive.filter(x=>x&&typeof x==='object'&&Object.hasOwn(statusName,x.status)).slice(0,200).map(x=>({id:scrub(x.id,60),status:x.status,note:scrub(x.note,500)}));
 if(raw.checks&&typeof raw.checks==='object'&&!Array.isArray(raw.checks)){
  if(legacy){for(const [id,v] of Object.entries(raw.checks).slice(0,200)){if(v&&Object.hasOwn(statusName,v.status)&&(v.status!=='none'||v.note))c.legacyReview.push({id:scrub(id,60),status:v.status,note:scrub(v.note,500)})}c.legacyReview=c.legacyReview.slice(0,400)}
  else {if(c.task==='inspection'&&raw.inspectV!==2&&Object.values(raw.checks).some(v=>v&&(v.status!=='none'||v.note)))c.inspectV=1;for(const a of allItems(c)){const v=raw.checks[a.id];if(v&&Object.hasOwn(statusName,v.status))c.checks[a.id]={status:v.status,note:scrub(v.note,500),...(/^[a-z0-9]{1,8}$/.test(v.sig||'')?{sig:v.sig}:{}),...(typeof v.law==='string'&&v.law.length<3000&&/^[A-Z0-9가-힣 @|-]*$/.test(v.law)?{law:v.law}:{}),...(['ok','na'].includes(v.was?.status)&&/^[a-z0-9]{1,8}$/.test(v.was.sig||'')?{was:{status:v.was.status,sig:v.was.sig,...(v.was.law?{law:1}:{})}}:{}),...(a.ms&&v.value?{value:scrub(v.value,12)}:{})}}}
  if(!legacy)for(const [id,v] of Object.entries(raw.checks).slice(0,200))if((c.task==='enforce'||id.endsWith(':1stbe2c'))&&v&&!c.checks[id]&&Object.hasOwn(statusName,v.status)&&scrub(v.note,500).trim()&&c.legacyReview.length<400)c.legacyReview.push({id:'종전 항목',status:v.status,note:scrub(v.note,500)});
  stampChecks(c);
  if(!legacy&&raw.status==='검토 기록 완료'&&!blockers(c).length)c.status='검토 기록 완료';
 }
 }return c}
function parseBackup(data){if(!data||data.format!=='hazmat-workspace'||!['1.0.0','1.1.0','1.2.0','1.3.0','1.4.0',VERSION].includes(data.version)||!Array.isArray(data.cases)||data.cases.length>100)throw Error('이 앱에서 쓰는 파일이 아닙니다.');return {cases:data.cases.filter(x=>!REMOVED_TASKS.includes(x?.task)).map(x=>sanitizeCase(MOVED_TASKS[x?.task]?{...x,task:MOVED_TASKS[x.task],procId:'temporary'}:x,false,!['1.3.0','1.4.0',VERSION].includes(data.version))),standalone:data.standalone?sanitizeCase(data.standalone,true):{id:'standalone',materials:[],samePlace:'',checks:{}}}}
document.addEventListener('change',async e=>{if(e.target.id==='cmpPick'){cmpState.i=Number(e.target.value);drawCompare();$('#cmpPick').focus();return}if(e.target.id!=='import')return;const file=e.target.files?.[0];e.target.value='';if(!file)return;try{if(file.size>5e6)throw Error('파일은 5MB 이내');const raw=JSON.parse(await file.text());if(raw?.schema===1){const n=useLaw(raw);if(n)try{localStorage.setItem(LAW_CACHE,JSON.stringify(raw))}catch{}render();toast(n?'법령 자료를 반영했습니다. 점검일 '+kday(LAW_DATA.checkedAt):'이미 같거나 더 새로운 법령 자료를 쓰고 있습니다.');return}const data=parseBackup(raw);if(!confirm('이전에 저장한 검토 기록 파일입니다. 지금 기록을 이 파일의 내용으로 바꿀까요?'))return;state.cases=data.cases;state.standalone=data.standalone;state.active=state.cases[0]?.id||null;state.step=0;saveNow();go('home');toast('검토 기록을 불러왔습니다.')}catch(err){toast('파일 열기 실패: '+err.message)}})
function render(){if(state.view==='facility')state.view='calc';if(state.view==='enforce')state.view='guide';renderNav();if(state.view==='home')home();else if(state.view==='tasks')tasks();else if(state.view==='guide')guideView();else if(state.view==='lawfind')lawFindView();else if(state.view==='forms')formsView();else if(state.view==='manual')manualView();else if(state.view==='case')caseView();else if(state.view==='cases')caseListView();else if(state.view==='calc')calcView();else if(state.view==='tools')toolsView();else if(state.view==='sources')sources();else if(state.view==='report'){const c=active();main.innerHTML=c?report(c):head('검토 건이 없습니다.')}else home()}
// 로고와 앱 이름: 어느 화면에서든 홈으로
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches?.('[data-home]')){e.preventDefault();go('home')}});
document.addEventListener('click',e=>{if(e.target.closest('[data-home]')){go('home');return}const nav=e.target.closest('[data-view]');if(nav){menuHome(nav.dataset.view);nav.dataset.view==='cases'?openCases():go(nav.dataset.view);return}const b=e.target.closest('[data-action]');if(!b)return;const a=b.dataset.action,c=active(),cx=calcContext();switch(a){case'manual-go':go(b.dataset.to);break;case'guide-open':{const ds=[...document.querySelectorAll('#guideBody .guide-part')],open=!ds.every(d=>d.open);ds.forEach(d=>d.open=open);b.textContent=open?'모두 접기':'모두 펼치기';break}case'new-menu':state.filter='';state.group='전체';go('tasks');break;case'new-case':if(state.cases.length>=100){toast('검토 건은 최대 100건입니다.');break}newCase(b.dataset.id);break;case'open-case':selectCase(b.dataset.id);break;case'delete-case':if(confirm('이 검토 기록을 삭제할까요?')){state.cases=state.cases.filter(x=>x.id!==b.dataset.id);if(state.active===b.dataset.id)state.active=null;mark();render()}break;case'case-list':openCases();break;case'case-filter':if(state.view==='cases'){state.caseFilter=b.dataset.filter;render()}else openCases(b.dataset.filter);break;case'go-case':go('case');break;case'go-calc':go('calc');break;case'site-mode':siteMode(c,b.dataset.mode);break;case'transfer-case':if(state.cases.length>=100){toast('검토 건은 최대 100건입니다.');break}{const prev=calcContext();newCase(b.dataset.id,prev)}break;case'group':state.group=b.dataset.group;render();break;case'step':state.step=Number(b.dataset.step);if(state.view!=='case'){go('case');break}render();if($('.steps')?.getBoundingClientRect?.().top<Math.max(0,$('.top')?.getBoundingClientRect?.().bottom||0))window.scrollTo({top:0,behavior:'instant'});break;case'check-go':{state.step=2;if(isSite(c))state.stage=checklist(c).find(a=>a.id===b.dataset.id)?.stage||0;render();const el=[...document.querySelectorAll('[data-check]')].find(x=>x.dataset.check===b.dataset.id)?.closest('.check,.flowstep');if(el){const d=el.closest('details');if(d)d.open=true;const top=$('.top')?.getBoundingClientRect?.().bottom||0;window.scrollTo({top:el.getBoundingClientRect().top+window.scrollY-Math.max(0,top)-16,behavior:'instant'});el.classList.add('spot');setTimeout(()=>el.classList.remove('spot'),2200)}break}case'add-material':if(cx.materials.length>=100){toast('품목은 최대 100개입니다.');break}cx.manualRatio='';cx.materials.push({mid:'',d:'',q:'',confirm:false});syncTiming(cx);resetChecks(cx);mark();render();break;case'pack-add':case'pack-del':case'pack-off':{const r=cx.materials[b.dataset.i];if(!r)break;const i=b.dataset.i;
 if(a==='pack-off')delete r.packs;else{if(a==='pack-del')r.packs.splice(Number(b.dataset.j),1);else if((r.packs||[]).length>=20){toast('용기는 20종류까지 넣을 수 있습니다.');break}else(r.packs=r.packs||[]).push(['','']);r.q=packQty(r.packs)}
 syncTiming(cx);resetChecks(cx);mark();render();const f=[...document.querySelectorAll(a==='pack-off'?'[data-mat=q][data-i="'+i+'"]':'[data-pack="0"][data-i="'+i+'"]')].at(-1);f?.focus();break}
case'remove-material':cx.materials.splice(Number(b.dataset.i),1);syncTiming(cx);resetChecks(cx);mark();render();break;case'clear-material':if(confirm('품목과 관련 확인 상태를 초기화할까요?')){cx.materials=[];cx.manualRatio='';syncTiming(cx);resetChecks(cx);mark();render()}break;case'tool-tab':state.tools=b.dataset.tab;render();break;case'finish':if(!c)break;{const bl=blockers(c);if(bl.length){toast(bl.join('\n'));break}c.status='검토 기록 완료';mark();render();toast('검토 기록을 완료했습니다. 법정 승인 확정이 아닙니다.')}break;case'report':if(c)go('report');break;case'print':window.print();break;case'report-txt':if(c)download('위험물_검토기록.txt',txtReport(c),'text/plain;charset=utf-8');break;case'cmp-mode':{const open=[...document.querySelectorAll('.cmp-art[open] summary')].map(x=>x.firstChild.data);cmpState.all=!!b.dataset.all;drawCompare(open);break}case'cmp-xlsx':case'cmp-hwpx':{const t=allCompares()[cmpState.i],x=a==='cmp-xlsx';download(cmpFile(t,x?'xlsx':'hwpx'),x?compareXlsx(t):compareHwpx(t),x?'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':'application/hwp+zip');break}case'report-xlsx':if(c)download('위험물_검토결과_'+(c.label.replace(/[^\p{L}\p{N}_-]+/gu,'_').replace(/^_+|_+$/g,'')||'검토')+'.xlsx',caseXlsx(c),'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');break;case'fix-txt':if(c)download('위험물_보완요청.txt',fixText(c),'text/plain;charset=utf-8');break;case'copy-fix':if(c)copyText(fixText(c));break;case'copy-keys':if(c)copyText(keyText(c));break;case'minor-work':if(c){const w=worksOf(c),k=b.dataset.work;c.minorWork=MINOR_WORKS.map(x=>x[0]).filter(x=>x===k?!w.includes(k):w.includes(x)).join(',');resetChecks(c);render()}break;case'site-stage':state.stage=Number(b.dataset.stage);render();{const el=$('#siteTabs');if(el?.getBoundingClientRect){const top=$('.top')?.getBoundingClientRect?.().bottom||0;window.scrollTo({top:el.getBoundingClientRect().top+window.scrollY-Math.max(0,top)-12,behavior:'instant'})}}break;case'site-memo':{const n=b.closest('.site-item').querySelector('textarea');n.hidden=false;b.remove();n.focus();break}case'check-more':{const m=b.closest('.checkstatus').querySelector('.check-more');m.hidden=!m.hidden;b.setAttribute('aria-expanded',String(!m.hidden));break}case'go-enforce':if(!c)break;if(state.cases.length>=100){toast('검토 건은 최대 100건입니다.');break}{const W=resultLeft(c);newCase('enforce',c);const n=active();n.facility=c.facility;const V=violation(b.dataset.k);if(V){n.disposition=V.kind;n.violation=V.k}n.label=(c.label+' 처분').slice(0,50);n.facts=W.fix.map(x=>x.a.title+(x.ch.note?.trim()?': '+x.ch.note.trim():'')).join('\n').slice(0,1000);mark();render()}break;case'backup':backup();break;case'erase-all':if(confirm('이 기기에 저장된 검토 기록과 계산값을 모두 지울까요? 되돌릴 수 없습니다.')){state.cases=[];state.active=null;state.standalone=blankCalc();saveNow();try{localStorage.removeItem(STORE);localStorage.removeItem(STORE+':damaged');localStorage.removeItem(STORE+':removed')}catch{}render();toast('이 기기의 기록을 모두 지웠습니다.')}break;case'mix-mode':state.toolValues.mixMode=b.dataset.mode;render();break;case'go-lawfind':go('lawfind');break;case'law-text':openLawText(b.dataset.law,b.dataset.part,nearText(b));break;case'law-text-close':$('#lawDialog').close();break;case'law-change':go('sources');$('#lawHistory')?.scrollIntoView?.({block:'start'});break;case'law-seen':markSeen();render();break}})
$('#menu').onclick=()=>$('#sidebar').classList.toggle('open');
$('#closeMenu').onclick=()=>$('#sidebar').classList.remove('open');
window.addEventListener('pagehide',()=>{if(state.dirty)saveNow()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state.dirty)saveNow()});
window.addEventListener('beforeunload',e=>{if(state.dirty)saveNow();if(state.dirty){e.preventDefault();e.returnValue=''}});
window.addEventListener('storage',e=>{if(e.key===STORE&&!state.dirty){if(e.newValue===null){state.cases=[];state.active=null;state.standalone=blankCalc()}else loadStore();render()}});
// 법령 데이터: 내장본 → 이 기기 저장본 → 서버 최신본 순으로 갱신한다.
const LAW_CACHE='hazmat-review:v1:law',LAW_REMOTE='/*__LAW_REMOTE__*/';
function useLaw(raw){const d=readLawData(raw);if(LAW_DATA.checkedAt&&d.checkedAt<LAW_DATA.checkedAt)return false;const changed=JSON.stringify(d)!==JSON.stringify(LAW_DATA);LAW_DATA=d;return changed}
try{if(LAW_EMBED)useLaw(LAW_EMBED)}catch{}
try{const s=localStorage.getItem(LAW_CACHE);if(s)useLaw(JSON.parse(s))}catch{}
let lawFetched=0;
async function updateLaw(){
 if(typeof fetch!=='function'||Date.now()-lawFetched<36e5)return;lawFetched=Date.now();
 const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),10000);
 try{const r=await fetch(location.protocol.startsWith('http')?'hazmat-law.json':LAW_REMOTE,{cache:'no-cache',credentials:'omit',signal:ctl.signal});if(!r.ok)throw Error('HTTP '+r.status);
  const raw=await r.json(),before=newChanges().length;
  if(useLaw(raw)){lawRecheck();try{localStorage.setItem(LAW_CACHE,JSON.stringify(raw))}catch{}
   // 입력 중이면 화면을 다시 그리지 않고 알림만 띄운다(다음 이동 때 반영).
   if(/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName||''))renderNav();else render();
   if(newChanges().length>before&&state.view!=='home')toast('법령 개정 알림이 있습니다. 홈 또는 판단 근거에서 확인하세요.')}
 }catch{lawFetched=0}finally{clearTimeout(t)}
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateLaw()});
loadStore();syncStore();lawRecheck();
window.HAZMAT_TEST={state,caseMatches,caseCount,facilityIVRatio,liquidVolume,filingCalc,processingCalc,processResult,lawLink,refParts,PROCESS,HOLIDAYS,ratio,dec,cmp,integer,fmt,periodEnd,dayAdd,era,checklist,progress,blockers,makeCase,parseBackup,prevention,periodic,legalDuties,eligibleEvents,dutyRatio,caseProcessOptions,caseXlsx,MATERIALS,FACILITIES,TASKS};
render();

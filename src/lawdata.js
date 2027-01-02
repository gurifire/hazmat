/* 법령 개정 자동 반영.
   LAW_BASE  : 앱에 들어 있는 기준값(기준 시행본)
   LAW_DATA  : law_update.py가 매일 국가법령정보센터 원문에서 만든 개정 내역(hazmat-law.json)
   val(key,date): 그 날짜에 시행 중인 값. 판정·기한은 모두 이 함수를 거친다. */
const LAW_EMBED=/*__LAW_EMBED__*/null;
let LAW_DATA={schema:1,checkedAt:'',versions:{},values:[],changes:[],files:{},texts:[]};
const PART_RE=/^(제\d+조(?:의\d+)?|별표 \d+(?:의\d+)?|서식 \d+(?:의\d+)?)$/;
const lawPart=label=>{const m=String(label||'').match(/^제\d+조(?:의\d+)?|^별표\s*\d+(?:의\d+)?|^서식\s*\d+(?:의\d+)?/);return m?m[0].replace(/^(별표|서식)\s*/,'$1 '):''};
const formPart=source=>{const m=String(source||'').match(/제(\d+)호(?:의(\d+))?서식/);return m?'서식 '+m[1]+(m[2]?'의'+m[2]:''):''};
// 형식이 어긋난 파일은 통째로 거부한다(판정값이 조용히 깨지지 않도록).
function readLawData(d){
 if(!d||d.schema!==1||!Array.isArray(d.values)||!Array.isArray(d.changes)||d.values.length>500||d.changes.length>1000||!/^\d{4}-\d{2}-\d{2}$/.test(d.checkedAt||''))throw Error('법령 데이터 형식 오류');
 const str=(s,n)=>typeof s==='string'?s.slice(0,n):'';
 const values=d.values.map(x=>{const b=LAW_BASE.values[x.key];if(!b||!validDate(x.from)||!Number.isInteger(x.v)||x.v<1||x.v/b.v>20||x.v/b.v<.05)throw Error('법령 값 범위 오류');return {key:x.key,from:x.from,v:x.v}}).sort((a,b)=>a.from<b.from?-1:a.from>b.from?1:0);
 const changes=d.changes.map(x=>{if(!LAW[x.law]||!PART_RE.test(x.part)||!validDate(x.ef)||!['auto','hold','wording','notice'].includes(x.kind))throw Error('개정 내역 형식 오류');return {id:x.law+'|'+x.part+'|'+x.ef,law:x.law,part:x.part,title:str(x.title,80),ef:x.ef,no:str(x.no,60),kind:x.kind,old:str(x.old,20000),new:str(x.new,20000),gone:x.gone===true,keys:Array.isArray(x.keys)?x.keys.filter(k=>LAW_BASE.values[k]):[]}}).sort((a,b)=>a.ef<b.ef?-1:a.ef>b.ef?1:0);
 const versions={};for(const k of Object.keys(LAW))if(Array.isArray(d.versions?.[k]))versions[k]=d.versions[k].filter(validDate).slice(0,50);
 const files={};for(const [k,a] of Object.entries(d.files||{}))if(/^[RE]\|(별표|서식) \d+(의\d+)?$/.test(k)&&Array.isArray(a)&&a.length===2&&a.every(n=>Number.isInteger(n)&&n>=0&&n<1e12))files[k]=a;
 return {schema:1,texts:readLawTexts(d.texts),files,checkedAt:d.checkedAt,app:/^\d{1,3}(\.\d{1,3}){1,2}$/.test(d.app||'')?d.app:'',versions,values,changes};
}
// 새 시행본에서 달라진 글. 모양이 어긋난 항목만 버린다(판정에는 쓰지 않는다).
function readLawTexts(a){
 const okTable=l=>{const t=JSON.parse(l.slice(1));return Array.isArray(t)&&t.length<999&&t.every(r=>Array.isArray(r)&&r.length&&r.every(c=>Array.isArray(c)&&typeof c[0]==='string'&&[c[1],c[2]].every(n=>Number.isInteger(n)&&n>0&&n<999)))};
 const pick=(o,re)=>{const x={};for(const [p,t] of Object.entries(o||{})){if(!re.test(p)||typeof t!=='string'||t.length>2e5)continue;try{if(t.split('\n').every(l=>l[0]==='▦'&&l.length>1?okGrid(l):l[0]!=='⊞'||okTable(l)))x[p]=t}catch(e){}}return x};
 return (Array.isArray(a)?a.slice(0,200):[]).filter(x=>x&&LAW[x.law]&&!LAW[x.law].fixed&&validDate(x.ef)&&x.ef>LAW[x.law].date).map(x=>({law:x.law,ef:x.ef,parts:pick(x.parts,/^(제\d+조(의\d+)?|별표 \d+(의\d+)?( 부표)?)$/),forms:pick(x.forms,/^(서식|별지) \d+(의\d+)?$/)})).sort((a,b)=>a.ef<b.ef?-1:a.ef>b.ef?1:0);
}
// 오늘 시행 중인 글의 시행일. 새 글을 아직 받지 못한 시행본은 치지 않는다.
const textsNow=(k,t=TODAY())=>LAW_DATA.texts.filter(x=>x.law===k&&x.ef<=t);
const textDate=k=>textsNow(k).at(-1)?.ef||LAW[k].date;
function val(key,date){let v=LAW_BASE.values[key].v;const d=validDate(date)?date:TODAY();for(const x of LAW_DATA.values)if(x.key===key&&x.from<=d)v=x.v;return v}
const lawDate=c=>validDate(c?.basis)?c.basis:TODAY();
const num=n=>Number(n).toLocaleString('ko-KR');
const kday=s=>{const [y,m,d]=s.split('-').map(Number);return y+'. '+m+'. '+d+'.'};
const matOptions=(m,date)=>m.options.length===1?[val('mat.'+m.id,date)]:m.options;
// 품명을 고를 때 저장된 지정수량이 개정 전·후 값 중 하나면, 계산에는 기준일의 값을 쓴다.
const knownMat=(m,d)=>m.options.includes(d)||LAW_DATA.values.some(x=>x.key==='mat.'+m.id&&x.v===d);
const changesOf=(law,part)=>LAW_DATA.changes.filter(x=>x.law===law&&x.part===part);
// 구조가 바뀌어 자동으로 읽을 수 없는 조문: 시행일부터 해당 판정을 보류한다.
function holdsFor(ref,date){const out=[];for(const v of String(ref||'').split(';')){const [k,...r]=v.split(':');if(!LAW[k])continue;for(const p of refParts(r.join(':')))for(const x of changesOf(k,lawPart(p)))if(x.kind==='hold'&&x.ef<=date&&!out.includes(x))out.push(x)}return out}
const holdText=hs=>hs.map(x=>LAW[x.law].name+' '+x.part+'('+kday(x.ef)+' 시행)').join(', ');
function changeSummary(x){
 if(x.kind==='auto'){const before=dayAdd(x.ef,-1);return x.keys.map(k=>{const b=LAW_BASE.values[k];return b.label+' '+num(val(k,before))+' → '+num(val(k,x.ef))+b.unit}).join(' / ')||'기준 숫자 변경'}
 return {hold:'조문 내용이 바뀜. 시행일부터 이 조문에 따른 판정을 보류하고 「원문 확인」으로 표시',wording:'문구 정비. 판정 기준은 그대로',notice:'조문 내용이 바뀜. 원문 확인 필요'}[x.kind];
}
const KIND={auto:['자동 반영','good'],hold:['판정 보류','bad'],wording:['문구 변경','blue'],notice:['원문 확인','warn']};
const MARK_DAYS=365;
function lawMark(law,part){return changesOf(law,lawPart(part)).filter(x=>x.ef>=dayAdd(TODAY(),-MARK_DAYS)).map(x=>'<button type="button" class="lawmark '+x.kind+'" data-action="law-change" title="'+esc(changeSummary(x))+'">'+kday(x.ef)+' '+(x.ef>TODAY()?'시행 예정':'개정 시행')+'</button>').join('')}
const seenChanges=()=>{const v=prefs().seen;return Array.isArray(v)?v:[]};
// 시행 전 개정은 확인 여부와 관계없이 시행일까지 계속 알리고, 시행된 개정은 「확인했음」을 누르면 닫는다
const newChanges=()=>{const s=seenChanges();return LAW_DATA.changes.filter(x=>x.ef>TODAY()||x.ef>=dayAdd(TODAY(),-MARK_DAYS)&&!s.includes(x.id+'|'+x.kind))};
function markSeen(){setPref('seen',LAW_DATA.changes.filter(x=>x.ef<=TODAY()).map(x=>x.id+'|'+x.kind).slice(-1000))}
function changeRow(x){const n=daysBetween(TODAY(),x.ef);return '<li><strong>'+esc(LAW[x.law].name+' '+x.part)+(x.title?' ('+esc(x.title)+')':'')+'</strong> <span class="lawday">'+kday(x.ef)+' '+(n>0?'시행 예정 · '+n+'일 남음':'시행')+'</span><br>'+badge(...KIND[x.kind])+' '+esc(changeSummary(x))+' '+directLink('원문',lawLink(x.law,x.part))+'</li>'}
// 변경 일정: 앞으로 시행되거나 시행된 지 90일이 안 된 변경. 제목은 바뀌는 것(법령·조례)에 따라 정해진다.
const SCHEDULE_DAYS=90,ORDINANCE_DAY='2027-02-17',isOrdinance=k=>k==='O'||k==='N';
function lawSchedule(t=TODAY()){
 const near=ef=>daysBetween(ef,t)<=SCHEDULE_DAYS,left=ef=>{const n=daysBetween(t,ef);return n>0?'시행 예정 · '+n+'일 남음':'시행 중'};
 const card=(b,day,text,links)=>'<div class="card" style="box-shadow:none">'+b+'<h3 class="topgap">'+day+'</h3><p>'+text+'</p>'+links+'</div>',by=new Map();
 for(const x of LAW_DATA.changes)if(near(x.ef)){const k=x.ef+'|'+x.law;by.set(k,[...(by.get(k)||[]),x])}
 const groups=[...by.values()].sort((a,b)=>a[0].ef.localeCompare(b[0].ef)),cards=o=>groups.filter(g=>isOrdinance(g[0].law)===o).map(g=>{const x=g[0],parts=[...new Set(g.map(y=>y.part))];
  return card(badge(left(x.ef),'warn'),kday(x.ef),esc(LAW[x.law].name+' '+parts.slice(0,3).join(', ')+(parts.length>3?' 외 '+(parts.length-3)+'건':'')),directLink('원문',LAW[x.law].url))}).join('');
 const whole=near(ORDINANCE_DAY),law=cards(false),ord=(whole?card(badge('종전 시행본'),'2024. 3. 20.','종전 제11조를 기준으로 임시저장·취급 승인 검토',refs('O:제11조'))+card(badge('전부개정 '+left(ORDINANCE_DAY),'warn'),'2027. 2. 17.','제9009호(2026. 12. 16. 공포): 제10조 승인절차 및 부칙 적용관계',refs('N:제10조·부칙')):'')+cards(true);
 const title=law&&!ord?'법령 변경 일정':ord&&!law?'조례 변경 일정':'법령·조례 변경 일정',grid=h=>'<div class="grid two">'+h+'</div>';
 return '<div class="card" id="lawSchedule"><h2>'+title+'</h2>'+(law&&ord?'<h3>법령</h3>'+grid(law)+'<h3 class="topgap">조례</h3>'+grid(ord):law||ord?grid(law||ord):'<p>예정된 변경이 없습니다.</p>')+(law||ord?note('기존 시설, 처분·신청, 시행일 경계는 부칙을 개별 확인하세요. 기준일에 따른 체크리스트 분기는 법률상 경과조치 판단을 대체하지 않습니다.','warn'):'')+'</div>'}
// 내려받은 파일을 쓰는 PC에 새 앱이 나왔음을 알린다(웹·설치 앱은 항상 최신).
const verNum=v=>String(v).split('.').reduce((a,x)=>a*1000+Number(x),0);
function appNews(){return !location.protocol.startsWith('http')&&LAW_DATA.app&&verNum(LAW_DATA.app)>verNum(APP_VERSION)?'<section class="notice warn appnews"><strong>새 버전 V'+esc(LAW_DATA.app)+'이 있습니다</strong> (지금 V'+APP_VERSION+'). 새 파일을 받아 쓰세요. <a class="btn small" target="_blank" rel="noopener noreferrer" href="'+LAW_REMOTE.replace('hazmat-law.json','')+'">새 파일 받으러 가기 ↗</a></section>':''}
function lawAlert(){
 const a=newChanges(),old=lawStale();
 return appNews()+(a.length?'<section class="notice lawnews" role="status"><h3>법령 개정 알림 '+a.length+'건</h3><ul>'+a.slice(0,5).map(changeRow).join('')+'</ul>'+(a.length>5?'<p>외 '+(a.length-5)+'건은 판단 근거에서 볼 수 있습니다.</p>':'')+'<div class="row">'+button('전체 개정 내역','law-change','small')+(a.some(x=>x.ef<=TODAY())?button('확인했음','law-seen','small primary'):'')+'</div></section>':'')+(old?note(old,'warn'):'');
}
const LAW_STALE=10;
function lawStale(){const c=LAW_DATA.checkedAt;if(!c)return '법령 자동 점검 자료를 아직 받지 못했습니다. 앱 기준일('+kday(LAW_BASE.dates.E)+' 시행령) 이후 개정은 원문에서 확인하세요.';const n=daysBetween(c,TODAY());return n>LAW_STALE?'법령 자동 점검 자료가 '+n+'일 지났습니다('+kday(c)+'). 인터넷에 연결해 다시 열거나 원문을 확인하세요.':''}
// 예정된 개정으로 이 건의 판정이 달라지는지 미리 계산해 보여준다.
function futureImpact(c,only=null){
 const now=lawDate(c),days=[...new Set([...LAW_DATA.values.map(x=>x.from),...LAW_DATA.changes.filter(x=>x.kind==='hold').map(x=>x.ef)])].filter(d=>d>now).sort().slice(0,4);
 if(!c.facility)return '';let prev=legalDuties(c);const out=[];
 for(const d of days){const next=legalDuties({...c,basis:d}),diff=next.filter(n=>{if(only&&!only.includes(n.id))return false;const p=prev.find(x=>x.id===n.id);return p&&p.status!==n.status}).map(n=>n.name+' '+dutyText(prev.find(x=>x.id===n.id))+' → '+dutyText(n));if(diff.length)out.push(kday(d)+'부터: '+diff.join(', '));prev=next}
 return out.length?'<div class="notice warn"><strong>개정으로 판정이 바뀝니다</strong><br>'+out.map(esc).join('<br>')+'</div>':'';
}
function lawVersionRow(k){const v=LAW_DATA.versions[k]||[],t=TODAY(),cur=v.filter(d=>d<=t).sort().pop(),next=v.filter(d=>d>t).sort();return (cur?'시행 중 '+cur:'앱 기준 '+LAW[k].date)+(next.length?' · 시행 예정 '+next.join(', '):'')}

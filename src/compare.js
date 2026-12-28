/* 신구대비표.
   ORD_PAIRS: 경기도 조례 전부개정(2027. 2. 17. 시행)의 조·항·호 짝. '새 조:줄|종전 조:줄|달라진 점'. 줄 번호는 LAW_TEXT의 줄(0=제목).
   달라진 점 앞의 *는 기준이 실제로 바뀐 것, 없으면 표현·위치만 바뀐 것. 종전이 비면 신설, 새 조가 비면 삭제.
   법령 개정은 law_update.py가 담아 준 개정 전·후 조문(change.old, change.new)으로 자동으로 만든다. */
const ORD_PAIRS={
'제2조':`2:0-1|2:0-1|장소 기준(제2항)과 저장·취급 기준(제3항)으로 나눔
2:2-3|2:2-3|"방화상 안전"을 "화재 예방상 안전"으로 고침
2:4|2:4|
2:5|2:5|
2:6||*화기를 함부로 쓰지 말 것 신설
2:7|2:6|
2:8-10|2:10-12|
2:11|2:13|"낙하"를 "떨어질"로 고침
2:12|2:14|
2:13|2:12|용기 충격 금지를 별도 호로 나눔
2:14|2:7|
2:15|2:9|
2:16|2:8|`,
'제3조':`3:0-1|3:0-1|소량 위험물의 범위(지정수량의 5분의 1 이상 ~ 지정수량 미만)는 그대로
3:2-3|3:2|*게시판에 적을 사항에서 이동탱크 적재중량 삭제
3:4-5|5:0-2|*옥내 벽·기둥·바닥·천장을 불연재료로 함. "내화구조 또는"과 보 삭제
3:6|5:3|*갑종·을종방화문을 60분+·60분·30분 방화문으로 바꿈
3:7|5:4|
3:8|5:5|
3:9|4:0-2|*옥외 울타리 등 경계표시 의무 삭제. 폭 2m 이상 공지 또는 방화상 유효한 담은 그대로. 탱크는 제외한다고 명시
3:10|3:13|
3:11|3:14-15|가열·건조설비의 직화 금지만 여기에 두고, 국부적 온도 상승 방지는 제3항제10호로 옮김
3:12|3:16|*온도가 변하는 설비에 온도측정장치 설치. 종전은 온도계·습도계·압력계 등 적응성 있는 측정장치
3:13|3:17|*압력이 오를 우려가 있는 설비에 압력계를 안전장치와 함께 설치하도록 명시
3:14|3:18|
3:15-19|3:24-25|*배관 시험압력을 나눔. 불연성 액체 1.5배 이상, 불연성 기체 1.1배 이상(종전은 모두 1.5배 이상)
3:20|3:26|
3:21|3:27|
3:22|3:28|
3:23-24|3:29|
3:25|3:30|
3:26|3:20|
3:27|3:21|
3:28|3:19|
3:29-30|3:3|*유지할 조건에 압력 추가. "환기설비"를 "환기를 실시"로 바꿈
3:31|3:4|
3:32|3:5|
3:33||*계기를 감시하며 알맞은 온도·습도·압력을 유지한 상태로 저장·취급할 것 신설
3:34|3:22|*쌓는 높이 4m 제한을 옥내로 한정
3:35|4:3|옥외 선반 높이 6m 제한은 그대로
3:36|3:6|
3:37|3:7|
3:38|3:8|
3:39|3:15|가열·건조 때 국부적 온도 상승 방지를 별도 호로 나눔
3:40|3:9|
3:41|3:10|
3:42|3:11|
3:43|3:12|*버너 사용 시 위험물이 넘치지 않게 할 것 추가
3:44|3:23|능력단위 3단위 이상은 그대로. 규칙 별표 17 인용 문장 삭제`,
'제4조':`4:0-1|9:0-1|
4:2-4|9:12-13|
4:5|9:14|*옥내 상치장소는 1층만 가능. "피난층" 삭제
4:6|9:2|
4:7|9:3|*탱크 용량을 자동차 최대적재량 이하로 할 것 추가
4:8|9:4|
4:9|9:5|
4:10|9:6|
4:11|9:7|
4:12|9:8|
4:13|9:9|
4:14|9:10|*탱크에 위험물 제품명(통칭명) 표시 추가
4:15|9:11|
4:16|9:15|*이동탱크에서 이동탱크로 주입 금지 신설
4:17|9:16|
4:18|9:19|
4:19|9:20|
4:20|9:18|
4:21-22|9:17|*건설현장 주유 예외에서 수동개폐장치 주입노즐 조건 삭제. 인화점 40도 이상은 그대로
4:23-26||*재난 현장에서 소방자동차, 긴급구조지원기관 자동차 등에 주유 허용. 인화점 40도 이상, 지정된 안전한 장소, 1대씩
4:27||*상치장소에 주차할 의무 명시
4:28|9:21|*위험물을 실은 채 주차할 수 있는 조건에 규칙 별표 6 Ⅸ 적합 추가`,
'제5조':`5:0-2|6:0-1|
5:3|6:2|
5:4-12|6:4|종전 두께표는 원문이 그림이라 이 표에 없음. 두께를 대조할 때는 원문 확인
5:13|6:3|
5:14|6:5|
5:15|6:6|
5:16|6:7|
5:17|6:8|
5:18|6:9|
5:19|6:10|
5:20|6:11|`,
'제6조':`6:0-2|7:0-1|
6:3|7:2|
6:4|7:3|
|7:4|옥내탱크 조에서는 삭제. 채광·조명·환기설비는 제3조제2항제2호라목에 있음`,
'제7조':`7:0-2|8:0-1|
7:3|8:2|
7:4|8:3|
7:5|8:4|
7:6|8:5|
7:7|8:6|
7:8|8:7|
7:9|8:8|`,
'제8조':`8:0-1||*제3류(자연발화성·금수성물질) 기준 신설. 지정수량의 5분의 1 미만이라도 적용
8:2-6||*물이 스며들지 않는 바닥, 망입유리·방화유리, 환기설비, "화기엄금"·"물기엄금" 게시판
8:7-12||*자연발화성물질 설비는 불연 금속 외장, 보냉장치, 밀폐형 구조, 불활성기체 봉입장치 등 5가지 모두 갖출 것
8:13||*고체 금수성물질을 담는 옥외 탱크에 방수성 불연재료 피복설비 설치
8:14-15||*마른 모래 600L 이상, 팽창질석·팽창진주암 960L 이상 비치. 능력단위 3 이상 소화기 2개 이상이면 예외. 보행거리 20m 이하
8:16-19||*물속에 저장하는 물품과 같은 장소 저장 금지, 불티·공기·물 접촉 금지, 건조하거나 불활성인 환경에서 개봉`,
'제9조':`9:0-1|10:0-1|*지정수량의 5분의 1 미만 동식물유류에는 제2조부터 제7조까지의 기준을 적용하지 않음
9:2|10:2|
9:3|10:3|*적용할 조문을 제2조부터 제7조까지로 바꿈. 종전은 제3조부터 제9조까지`,
'제10조':`10:0-1|11:0-1|*신청서에 위치도와 위험물 배치도 첨부. 전자문서로도 신청 가능
10:2-4|11:2-4|*신고증명서 대신 신청서 사본에 승인 사실을 표시해 통보. 컨테이너식 이동탱크가 아니면 반복 승인으로 90일을 넘길 수 없음
10:5-6|11:5-6|
10:7|11:7|
10:8-12|11:8-11|공지 너비 3m·4m·5m 이상과 높이 1.5m 이상 경계표시는 그대로
10:13||*임시저장·취급 장소에 표지와 게시판 설치 신설
10:14|11:12|소화기 능력단위 3단위 이상 2개 이상은 그대로
10:15|11:13|
10:16-20|11:14-18|
10:21|11:19|
10:22|11:20|`,
'제11조':`11:0-1|14:0-1|*유지·관리 의무자를 관계인에서 소량 위험물을 저장·취급하는 자로 바꿈
|14:2|*시정보완 명령 규정 삭제. 과태료는 기준 위반에 바로 부과(제14조)`,
'제12조':`12:0-1|12:0-1|*특례 범위를 제3조부터 제9조까지와 제10조제3항·제6항으로 한정. 종전은 제3조부터 제11조까지
12:2|12:2|
12:3|12:3|`,
'제13조':`13:0-1|13:0-1|*보세구역 옥외저장소에서 제6류 위험물(다목)과 국제해상위험물규칙 용기에 담은 위험물(마목) 제외`,
'제14조':`14:0-7|15:0-1|*명령을 어겼을 때가 아니라 기준을 위반하면 바로 과태료. 대상 6가지. 금액 50만·100만·200만원은 그대로
14:8|15:1|위반 횟수는 최근 1년으로 계산. 그대로
14:9||*가중 처분의 차수 계산 방법 신설`,
'부칙':`99:0-1||*시행일: 공포(2026. 12. 16.) 후 2개월이 지난 날
99:2-3||*기존에 적합하게 설치한 시설은 새 시설기준에 맞는 것으로 봄. 허가 대상에 준하는 변경은 바뀌는 부분만 새 기준
99:4-5||*시행 전에 받은 임시저장 승인과 진행 중인 신청은 종전 규정에 따름
99:6||*그 밖의 처분·신청은 새 조례에 따른 것으로 봄
99:7||*시행 전 위반행위의 과태료는 종전 규정에 따름`};
const flatLaw=s=>s.replace(/^(?:[①-⑮]|\d+(?:의\d+)?\. |[가-힣]\. |\d+\) |\(표\) )/,'').replace(/[\s·ㆍ“”"']/g,'');
const cleanLaw=l=>l.replace(/^\(표\) /,'▪ ').replace(/ ?\[(?:신설|제\d+항에서)[^\]]*\]/g,'');
// 줄마다 '제3조제2항제2호가목' 이름을 붙인다.
function lawLines(text,art){
 let h='',o='',m='',base=art;
 return text.split('\n').map((l,i)=>{const c='①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮'.indexOf(l[0]),n=l.match(/^(\d+(?:의\d+)?)\. /),k=l.match(/^([가-힣])\. /),j=art==='부칙'&&l.match(/^제\d+조/);
  if(i===0)return {t:l,at:art};
  if(j){h=o=m='';return {t:l,at:base=art+' '+j[0]}}
  if(c>=0){h='제'+(c+1)+'항';o=m=''}else if(n){const [a,b]=n[1].split('의');o='제'+a+'호'+(b?'의'+b:'');m=''}else if(k)m=k[1]+'목';
  return {t:l,at:base+h+o+m}});
}
const pickLines=(L,range)=>{const [a,b]=range.split('-').map(Number);return L.slice(a,(b??a)+1)};
function sideOf(lines){if(!lines.length)return null;const at=[...new Set(lines.filter((x,i)=>i||lines.length===1||!/^제\d+조(?:의\d+)?\(/.test(x.t)).map(x=>x.at))];return {at:at.length===2&&at[1].startsWith(at[0])?at[1]:at.length>1?at[0]+' ~ '+at.at(-1).replace(/^제\d+조(?:의\d+)?(?=제)/,''):at[0],text:lines.map(x=>cleanLaw(x.t)).join('\n')}}
const kindOf=(o,n,big)=>!o?'new':!n?'del':big?'mod':o.text.split('\n').map(flatLaw).join('')===n.text.split('\n').map(flatLaw).join('')?'same':'word';
const CMP_KIND={new:['신설','blue'],mod:['변경','warn'],del:['삭제','bad'],word:['표현·위치만','good'],same:['내용 같음','good']};
let ordCmp=null;
function ordinanceCompare(){
 if(ordCmp)return ordCmp;const cache={},L=(k,n)=>{const a=n==='99'?'부칙':'제'+n+'조';return cache[k+a]||=lawLines(LAW_TEXT[k][a],a)};
 const groups=Object.entries(ORD_PAIRS).map(([art,rows])=>({name:LAW_TEXT.N[art].split('\n')[0],rows:rows.split('\n').map(r=>{
  const [n,o,note]=r.split('|'),side=(k,s)=>{if(!s)return null;const [a,b]=s.split(':');return sideOf(pickLines(L(k,a),b))},O=side('O',o),N=side('N',n),big=note[0]==='*';
  return {o:O,n:N,kind:kindOf(O,N,big),note:note.replace(/^\*/,'')}})}));
 return ordCmp={id:'ord',name:'경기도 위험물안전관리 조례',before:'종전 2024. 3. 20. 시행',after:'개정 2027. 2. 17. 시행',foot:'제9009호, 2026. 12. 16. 공포, 전부개정. 제1조(목적)는 바뀌지 않아 뺐습니다.',ef:ORDINANCE_DAY,groups};
}
// 두 조문을 줄 단위로 짝짓는다: 같은 줄을 먼저 맞추고, 그 사이에 남은 줄은 비슷한 것끼리 묶는다.
function lcsPairs(a,b,eq=(x,y)=>x===y){
 const m=a.length,n=b.length,t=Array.from({length:m+1},()=>new Uint16Array(n+1));
 for(let i=m-1;i>=0;i--)for(let j=n-1;j>=0;j--)t[i][j]=eq(a[i],b[j])?t[i+1][j+1]+1:Math.max(t[i+1][j],t[i][j+1]);
 const out=[];let i=0,j=0;while(i<m&&j<n){if(eq(a[i],b[j]))out.push([i++,j++]);else if(t[i+1][j]>=t[i][j+1])i++;else j++}return out;
}
const words=s=>s.match(/^\s+|\S+\s*/g)||[];
function likeness(a,b){const x=words(a).map(w=>w.trim()),y=words(b).map(w=>w.trim());return x.length+y.length?2*lcsPairs(x,y).length/(x.length+y.length):0}
function autoRows(oldText,newText,art){
 const A=oldText?lawLines(oldText,art):[],B=newText?lawLines(newText,art):[],rows=[],push=(a,b)=>{const o=a&&sideOf([a]),n=b&&sideOf([b]),same=o&&n&&flatLaw(a.t)===flatLaw(b.t);rows.push({o:o||null,n:n||null,kind:!o?'new':!n?'del':same?'same':'mod',note:''})};
 const anchors=[...lcsPairs(A.map(x=>flatLaw(x.t)),B.map(x=>flatLaw(x.t))),[A.length,B.length]];let i=0,j=0;
 for(const [x,y] of anchors){
  while(i<x||j<y){
   if(i>=x){push(null,B[j++]);continue}if(j>=y){push(A[i++],null);continue}
   let best=null;for(let p=i;p<x;p++)for(let q=j;q<y;q++){const s=likeness(A[p].t,B[q].t);if(s>=.4&&(!best||s>best[0]))best=[s,p,q]}
   if(!best){push(A[i++],null);continue}while(i<best[1])push(A[i++],null);while(j<best[2])push(null,B[j++]);push(A[i++],B[j++]);
  }
  if(x<A.length&&y<B.length){push(A[i++],B[j++])}
 }
 return rows;
}
// 자동 점검으로 들어온 개정: 시행일과 법령이 같은 것끼리 한 표로 만든다.
function lawCompares(){
 const by=new Map();for(const x of LAW_DATA.changes)if(x.ef>=dayAdd(TODAY(),-MARK_DAYS)){const k=x.law+'|'+x.ef;by.set(k,[...(by.get(k)||[]),x])}
 return [...by.entries()].map(([id,list])=>{
  const law=LAW[list[0].law],base=x=>x.old||(LAW_TEXT[x.law]?.[x.part]&&!x.part.startsWith('별표')?LAW_TEXT[x.law][x.part]:''),can=x=>(x.new||x.gone)&&base(x),groups=list.filter(can).map(x=>{const t=(x.new||base(x)).split('\n')[0],rows=autoRows(base(x),x.new,x.part);return {name:t.startsWith(x.part)?t:x.part+(x.title?'('+x.title+')':''),note:changeSummary(x),rows}});
  return {id,name:law.name,before:'개정 전',after:'개정 '+kday(list[0].ef)+' 시행',foot:[list[0].no&&'공포번호 '+list[0].no,'조문을 자동으로 맞춘 표입니다. 처리 전에 원문을 확인하세요.'].filter(Boolean).join('. ').replace('.. ','. '),ef:list[0].ef,groups,rest:list.filter(x=>!can(x))}});
}
const allCompares=()=>[...(ORDINANCE_DAY>=dayAdd(TODAY(),-MARK_DAYS)?[ordinanceCompare()]:[]),...lawCompares()].sort((a,b)=>a.ef<b.ef?-1:a.ef>b.ef?1:0);
const bigKind=k=>k==='new'||k==='mod'||k==='del';
const cmpGroups=(t,all)=>t.groups.map(g=>({...g,rows:all?g.rows:g.rows.filter(r=>bigKind(r.kind))})).filter(g=>g.rows.length);
// 바뀐 낱말만 표시한다. [글자, 바뀜 여부] 묶음을 돌려준다. 띄어쓰기만 다른 곳은 바뀐 것으로 보지 않는다.
function diffRuns(a,b){
 const A=words(a),B=words(b),f=s=>s.replace(/[\s·ㆍ“”"]/g,''),runsA=[],runsB=[],add=(R,t,on)=>{if(!t)return;const l=R.at(-1);if(l&&l[1]===on)l[0]+=t;else R.push([t,on])};let i=0,j=0;
 for(const [x,y] of [...lcsPairs(A.map(f),B.map(f)),[A.length,B.length]]){const p=A.slice(i,x).join(''),q=B.slice(j,y).join(''),on=f(p)!==f(q);add(runsA,p,on);add(runsB,q,on);if(x<A.length){add(runsA,A[x],false);add(runsB,B[y],false)}i=x+1;j=y+1}
 return [runsA,runsB];
}
// 항·호 번호는 비교에서 빼고 바뀐 낱말을 찾는다.
const CMP_NUM=/^(?:제\d+조(?:의\d+)?(?=\()|[①-⑮] |\d+(?:의\d+)?\. |[가-힣]\. |\d+\) )/gm;
function rowRuns(r){
 if(!r.o||!r.n)return [r.o&&[[r.o.text,false]],r.n&&[[r.n.text,false]]];
 const M='\u0001',mark=s=>s.replace(CMP_NUM,x=>M.repeat(x.length)),x=mark(r.o.text),y=mark(r.n.text),bare=s=>s.replaceAll(M,'');
 const back=(runs,marked,src)=>{const on=runs.flatMap(([t,v])=>Array(t.length).fill(v)),out=[];let p=0;for(let i=0;i<src.length;i++){const v=marked[i]===M?false:on[p++],l=out.at(-1);if(l&&l[1]===v)l[0]+=src[i];else out.push([src[i],v])}return out};
 const [a,b]=diffRuns(bare(x),bare(y));return [back(a,x,r.o.text),back(b,y,r.n.text)];
}
// 화면
const cmpState={i:0,all:false};
const cmpCount=t=>{const n={new:0,mod:0,del:0};t.groups.forEach(g=>g.rows.forEach(r=>{if(r.kind in n)n[r.kind]++}));return n};
const runsHTML=(runs,tag)=>runs.map(([t,on])=>on?'<'+tag+'>'+esc(t)+'</'+tag+'>':esc(t)).join('').replace(/\n/g,'<br>');
const cmpAt=(o,n)=>n?n.at+(o&&o.at!==n.at?' (종전 '+o.at+')':''):'종전 '+o.at;
function cmpRow(r,t){
 const [a,b]=rowRuns(r),cell=(name,runs,none,tag)=>'<div><p class="cmp-side">'+name+'</p>'+(runs?'<p>'+runsHTML(runs,tag)+'</p>':'<p class="muted">'+none+'</p>')+'</div>';
 return '<div class="cmp-row"><div class="cmp-head"><strong>'+esc(cmpAt(r.o,r.n))+'</strong>'+badge(...CMP_KIND[r.kind])+'</div>'+(r.note?'<p class="cmp-note">'+esc(r.note)+'</p>':'')+'<div class="cmp-pair">'+cell(t.id==='ord'?'종전':'개정 전',a,'없음 (신설)','del')+cell('개정',b,'없음 (삭제)','ins')+'</div></div>';
}
function compareView(){
 const list=allCompares();if(!list.length)return '';const t=list[cmpState.i]||list[cmpState.i=0],n=cmpCount(t),G=cmpGroups(t,cmpState.all);
 return '<section class="card topgap" id="lawCompare"><h2>신구대비표</h2>'+(list.length>1?'<label class="field">개정<select id="cmpPick">'+list.map((x,i)=>'<option value="'+i+'"'+(i===cmpState.i?' selected':'')+'>'+esc(x.name+' · '+kday(x.ef)+' 시행')+'</option>').join('')+'</select></label>':'')+
  '<p class="cmp-name"><strong>'+esc(t.name)+'</strong><br>'+esc(t.before+' → '+t.after)+'</p><p>'+[['변경',n.mod],['신설',n.new],['삭제',n.del]].map(([k,v])=>k+' <strong>'+v+'</strong>').join(' · ')+'</p>'+
  '<div class="row"><button type="button" class="btn small" data-action="cmp-mode" data-all="" aria-pressed="'+!cmpState.all+'">바뀐 기준만</button><button type="button" class="btn small" data-action="cmp-mode" data-all="1" aria-pressed="'+cmpState.all+'">전체 조문</button></div>'+
  '<div class="row">'+button('엑셀로 받기','cmp-xlsx','small primary')+button('한글로 받기','cmp-hwpx','small primary')+'</div>'+
  G.map(g=>'<details class="guide-part cmp-art"><summary>'+esc(g.name)+' <span class="muted">'+g.rows.length+'건</span></summary>'+(g.note?note(g.note):'')+g.rows.map(r=>cmpRow(r,t)).join('')+'</details>').join('')+
  (t.rest?.length?'<div class="notice">별표처럼 앱에서 맞춰 볼 수 없는 조문은 원문에서 비교하세요. '+t.rest.map(x=>directLink(x.part,lawLink(x.law,x.part))).join(' ')+'</div>':'')+'<p class="muted">'+esc(t.foot)+' 받는 파일에는 지금 화면에 고른 범위가 담깁니다.</p></section>';
}
function drawCompare(open=[]){const box=$('#lawCompare');if(!box)return;box.outerHTML=compareView();document.querySelectorAll('.cmp-art').forEach(d=>{d.open=open.includes(d.querySelector('summary').firstChild.data)})}
const cmpFile=(t,ext)=>'신구대비표_'+t.name.replace(/[^\p{L}\p{N}]+/gu,'_')+'_'+t.ef.replaceAll('-','')+'.'+ext;
const cmpRows=t=>cmpGroups(t,cmpState.all).flatMap(g=>g.rows.map((r,i)=>({...r,note:r.note||(!i&&g.note)||'',runs:rowRuns(r)})));
function compareXlsx(t){
 return xlsxFile([{name:'신구대비표',title:t.name+' 신구대비표',sub:t.before+' → '+t.after+'  |  '+t.foot,filter:true,cols:[['번호',6,'mid'],['구분',12,'mid'],[t.id==='ord'?'종전 조항':'개정 전 조항',18,'bold'],[t.id==='ord'?'종전':'개정 전',52],['개정 조항',18,'bold'],['개정',52],['달라진 점',34]],
  rows:cmpRows(t).map((r,i)=>[[String(i+1),'mid'],[CMP_KIND[r.kind][0],{new:'ok',mod:'unknown',del:'fix'}[r.kind]||'none'],r.o?.at||'',r.o?{runs:r.runs[0]}:['(신설)','none'],r.n?.at||'',r.n?{runs:r.runs[1]}:['(삭제)','none'],r.note])}]);
}

/* 제조소등 조건(시설 유형·배수·품명·탱크 용량)별로 설치·확보할 것 요약.
   근거: 시행규칙 제41~43조, 별표 4~17 (2026-07-01 시행본 원문 대조).
   입력값으로 확정되는 것만 단정하고, 앱이 모르는 조건(면적·높이·인화점 등)은 asks로 돌린다. */
const NEEDS_ID=ids=>m=>ids.includes(Number(m.id));
const isG=(...gs)=>m=>gs.includes(m.group);
const M_FLASH70=NEEDS_ID([36,37,38,39]),M_VAPOR=NEEDS_ID([30,31,32,33,34,35]),M_WATER=NEEDS_ID([19,20,21,22,24,25,26,27,28]),M_ANNEX11=NEEDS_ID([18,31,32,33]);
// 배수 구간표: [이하 배수, 너비…]. 마지막 줄은 초과 구간.
const GAP={'1':[[10,3],[0,5]],'2':[[5,0,.5],[10,1,1.5],[20,2,3],[50,3,5],[200,5,10],[0,10,15]],'3':[[500,3],[1000,5],[2000,9],[3000,12],[4000,15]],'8':[[10,3],[20,5],[50,9],[200,12],[0,15]]};
const gapRow=(id,N)=>GAP[id].find(r=>!r[0]||cmp(N,integer(r[0]))<=0);
const upTo1=v=>{const n=(v.n*10n+v.d-1n)/v.d;return prettyNumber(String(n/10n))+(n%10n?'.'+n%10n:'')};
function facilityNeeds(c){
 const x=f(c.facility);if(!x||isTemp(c)||c.permitMode==='temp')return null;
 const id=x.id,dr=dutyRatio(c),N=dr.total,M=dr.r?dr.r.items.map(i=>i.m):[],D=lawDate(c);
 const all=fn=>M.length>0&&M.every(fn),some=fn=>M.some(fn),ge=n=>N!==null&&cmp(N,integer(n))>=0,over=n=>N!==null&&cmp(N,integer(n))>0;
 const six=all(isG('제6류')),oil=some(isG('제4류')),hi=all(M_FLASH70),vol=['3','4','5','9'].includes(id)?liquidVolume(c,dr).value:null,volGe=n=>vol!==null&&cmp(vol,integer(n))>=0;
 const rows=[],asks=[],put=(k,v,open=false)=>rows.push({k,v,open}),ask=v=>asks.push(v);

 // 1. 소화설비 (별표 17 Ⅰ)
 let lv='',by='';
 const need=(a,b)=>{lv=ge(a)?'Ⅰ':ge(b)?'Ⅱ':N===null?'':'Ⅲ';by=ge(a)?num(a)+'배 이상':ge(b)?num(b)+'배 이상':N===null?'':num(b)+'배 미만'};
 if(id==='1'||id==='13'){need(100,10);if(lv!=='Ⅰ')ask((lv==='Ⅱ'?'':'연면적 600㎡ 이상이면 소화난이도 Ⅱ. ')+'연면적 1,000㎡ 이상, 지반면에서 6m 이상 높이의 취급설비'+(id==='13'?', 다른 용도가 함께 있는 건축물':'')+'이면 소화난이도 Ⅰ')}
 else if(id==='2'){need(150,10);if(lv!=='Ⅰ')ask((lv==='Ⅱ'?'':'단층이 아니면 소화난이도 Ⅱ. ')+'연면적 150㎡ 초과, 처마높이 6m 이상 단층, 다른 용도가 함께 있는 건축물이면 소화난이도 Ⅰ(구획·품명 예외 있음)')}
 else if(id==='3'){
  if(six){lv='Ⅲ';by='제6류만 저장'}
  else if(volGe(240000)&&!some(m=>m.units==='kg')){lv='Ⅰ';by='24만 L 이상 지상탱크는 액표면적 40㎡ 이상이거나 높이 6m 이상'}
  else if(all(isG('제2류'))&&ge(100)){lv='Ⅰ';by='고체위험물 100배 이상'}
  else{lv='Ⅱ';by='탱크 크기 확인 전 최소 기준';ask('액표면적 40㎡ 이상 또는 지반면에서 옆판 상단까지 6m 이상이면 소화난이도 Ⅰ')}
 }
 else if(id==='4'){if(six){lv='Ⅲ';by='제6류만 저장'}else{lv='Ⅱ';by='탱크 크기 확인 전 최소 기준';ask('액표면적 40㎡ 이상, 바닥면에서 옆판 상단까지 6m 이상, 단층 외 건축물에서 인화점 38℃ 이상 70℃ 미만을 5배 이상 저장하면 소화난이도 Ⅰ')}}
 else if(id==='8'){
  const s=dr.r?dr.r.items.filter(i=>M_ANNEX11(i.m)).reduce((a,i)=>add(a,i.v),integer(0)):null,sGe=n=>s&&cmp(s,integer(n))>=0;
  if(sGe(100)){lv='Ⅰ';by='제1석유류·알코올류·인화성고체 100배 이상'}else if(sGe(10)){lv='Ⅱ';by='제1석유류·알코올류·인화성고체 10배 이상'}else if(ge(100)){lv='Ⅱ';by='100배 이상'}else if(N!==null){lv='Ⅲ';by='Ⅰ·Ⅱ 기준 미만'}
  if(M.some(NEEDS_ID([18])))ask('인화성고체는 인화점 21℃ 미만인 것만 위 배수에 넣음');
  if(M.some(NEEDS_ID([13])))ask('덩어리 황은 배수가 아니라 경계표시 안 면적으로 판단: 5㎡ 이상 Ⅱ, 100㎡ 이상 Ⅰ');
 }
 else if(id==='9'){if(all(isG('제2류'))&&ge(100)){lv='Ⅰ';by='고체위험물 100배 이상'}else ask('액표면적 40㎡ 이상이면 소화난이도 Ⅰ(제6류 등 예외)')}
 else if(id==='10'){lv='Ⅲ';by='옥내주유취급소가 아닌 경우';ask('옥내주유취급소이면 소화난이도 Ⅱ, 직원 외 출입 부분(사무소·정비·점포 등) 면적 합이 500㎡를 넘으면 소화난이도 Ⅰ로 스프링클러설비(건축물)도 필요')}
 else if(id==='11'){if(N!==null){lv=over(20)?'Ⅱ':'Ⅲ';by=over(20)?'제2종 판매취급소':'제1종 판매취급소'}}
 else if(id==='12'){lv='Ⅰ';by='이송취급소는 모두 해당'}
 else if(['5','6','7'].includes(id)){lv='Ⅲ';by='시설 유형 전체'}
 if(hi&&['Ⅰ','Ⅱ'].includes(lv)&&['1','2','3','4','8','13'].includes(id))ask('인화점 100℃ 이상 제4류만 100℃ 미만으로 저장·취급하면 배수·탱크 크기 기준에서 빠져 등급이 낮아질 수 있음');
 const units=N===null?'':upTo1(frac(N.n,N.d*10n)),fifth=N===null?'':upTo1(frac(N.n,N.d*50n));
 const foam=all(NEEDS_ID([13]))?'물분무소화설비':hi?'물분무소화설비 또는 고정식 포소화설비'+(id==='4'?'(고정식 가스·분말도 가능)':''):id==='4'?'고정식 포소화설비 또는 고정식 가스·분말소화설비':'고정식 포소화설비(포가 맞지 않으면 분말소화설비)';
 let fire='';
 if(id==='7')fire='자동차용소화기 2개 이상(예: 분말 3.3kg 이상)'+(some(NEEDS_ID([21,22]))?', 마른모래나 팽창질석 추가':'');
 else if(id==='5')fire='능력단위 3 이상인 소형수동식소화기 등 2개 이상';
 else if(lv==='Ⅰ')fire=['3','9'].includes(id)?foam+(id==='3'&&oil?', 소형수동식소화기 등 2개 이상':''):id==='2'?'옥외소화전·스프링클러·고정식 물분무등소화설비 중 선택. 처마높이 6m 이상 단층이나 복합건축물은 스프링클러 또는 고정식 물분무등':'옥내소화전·옥외소화전·스프링클러·물분무등소화설비 중 선택. 연기가 찰 우려가 있으면 스프링클러 또는 고정식 물분무등';
 else if(lv==='Ⅱ')fire=['3','4'].includes(id)?'대형수동식소화기와 소형수동식소화기 등 각 1개 이상. Ⅰ등급이면 '+foam:'대형수동식소화기, 소형수동식소화기 등 능력단위 합 '+(fifth?fifth+' 이상(위험물 소요단위 '+units+'의 1/5)':'위험물 소요단위의 1/5 이상');
 else if(lv==='Ⅲ')fire='소형수동식소화기 등 능력단위 합이 소요단위 이상'+(units?'(위험물분 '+units+' + 건축물·공작물분)':'');
 else fire=id==='9'?'Ⅰ등급이면 '+foam:'배수를 입력하면 등급과 설비가 표시됩니다';
 if(lv==='Ⅰ'&&['1','2','8','12','13'].includes(id)&&oil)fire+='. 제4류에는 옥내·옥외소화전이 적응하지 않음';
 if(some(M_WATER))fire+='. 금수성 물질에는 물·포가 적응하지 않음';
 put('소화설비',(lv?'소화난이도 '+lv+(by?'('+by+')':'')+'. ':'')+fire,!lv);

 // 2. 경보설비 (제42조, 별표 17 Ⅱ)
 const any='자동화재탐지·비상경보·확성장치·비상방송설비 중 1종 이상';
 if(id==='12')put('경보설비','이송기지에 비상벨장치와 확성장치, 가연성 증기가 생기는 펌프실 등에 가연성증기 경보설비');
 else if(id!=='7'){
  if(N===null)put('경보설비','10배 이상이면 '+any,true);
  else if(!ge(10))put('경보설비','설치 의무 없음(10배 미만)');
  else{
   const hot=some(NEEDS_ID([30,31,32,33]));
   if(id==='3'&&hot&&volGe(10000000))put('경보설비','자동화재탐지설비와 자동화재속보설비(1,000만 L 이상, 특수인화물·제1석유류·알코올류). 별표 17의 제외 조건 확인');
   else if(id==='2'&&ge(100)&&!hi)put('경보설비','자동화재탐지설비(100배 이상)');
   else if(['1','13'].includes(id)&&ge(100)&&!hi)put('경보설비','옥내에서 취급하면 자동화재탐지설비(100배 이상), 옥외면 '+any);
   else put('경보설비',any+'(10배 이상)');
   if(['1','13'].includes(id)&&(!ge(100)||hi))ask('연면적 500㎡ 이상'+(id==='13'?'이나 복합건축물':'')+'이면 자동화재탐지설비');
   if(id==='2'&&(!ge(100)||hi))ask('연면적 150㎡ 초과, 처마높이 6m 이상 단층, 복합건축물이면 자동화재탐지설비(예외 있음)');
   if(id==='4')ask('단층 외 건축물에 있고 소화난이도 Ⅰ이면 자동화재탐지설비');
   if(id==='10')ask('옥내주유취급소이면 자동화재탐지설비');
   if(id==='3'&&hot&&vol===null)ask('탱크 1기가 1,000만 L 이상이면 자동화재탐지설비와 자동화재속보설비');
  }
 }
 // 3. 피난설비 (제43조, 별표 17 Ⅲ)
 if(id==='10')put('피난설비','옥내주유취급소이거나 2층 이상에 점포·휴게음식점·전시장이 있으면 유도등(비상전원 포함)',true);
 // 4. 피뢰설비
 if(['1','2','3','13'].includes(id)&&!six&&(N===null||ge(10)))put('피뢰설비',(N===null?'10배 이상이면 ':'')+'피뢰침(주위 상황에 따른 예외 확인)',N===null);
 if(id==='12')put('피뢰설비','배관 부분을 뺀 이송취급소에 설치(주위 상황에 따른 예외 확인)');
 // 5. 공지·안전거리
 const third=' 이상. 제6류만 저장하면 1/3까지 줄임(최소 1.5m)';
 const gid=id==='13'?'1':id;
 if(GAP[gid]){
  if(N===null)put('보유공지','배수를 입력하면 너비가 표시됩니다',true);
  else{const r=gapRow(gid,N);put('보유공지',!r?'탱크 지름(긴 변)과 높이 중 큰 값 이상(4,000배 초과). 최소 15m, 30m를 넘으면 30m까지':id==='2'?(r[1]?'내화구조 '+r[1]+'m, 그 밖 '+r[2]+'m 이상':'내화구조가 아니면 '+r[2]+'m 이상')+(over(50)?'':'. 소규모 특례(별표 5 Ⅳ) 별도'):r[1]+'m'+(six&&id==='3'?third:' 이상')+(id==='8'&&(six||all(NEEDS_ID([38])))?'의 1/3까지 줄일 수 있음':''))}
  const free=six||(id==='2'&&all(NEEDS_ID([38,39]))&&N!==null&&!ge(20));
  if(!free)put('안전거리','주거 10m, 학교·병원·극장 등 30m, 지정문화유산 50m, 가스시설 20m 이상(담 설치 등 단축·예외 확인)');
 }
 if(id==='6')put('공지·간격','옥외 1m 이상, 전용실 안은 벽과 0.5m 이상');
 if(id==='10')put('주유공지','너비 15m, 길이 6m 이상 콘크리트 등 포장. 고정급유설비가 있으면 급유공지도 확보');
 // 6. 시설별 필수 설비
 const vent=oil||!M.length?'통기관(압력탱크는 안전장치), ':'';
 if(['1','13'].includes(id))put('시설설비','채광·조명·환기설비, 증기·미분이 찰 우려가 있으면 배출설비, 액체는 스며들지 않는 바닥과 집유설비, 방화문');
 if(id==='2')put('시설설비','채광·조명·환기설비'+(some(M_VAPOR)?', 증기를 지붕 위로 빼는 배출설비':M.length?'':', 인화점 70℃ 미만이면 배출설비')+', 액체는 스며들지 않는 바닥과 집유설비, 방화문');
 if(id==='3'){
  if(oil||some(isG('제3류','제5류'))||!M.length)put('방유제',(oil?'':'인화성 액체이면 ')+'가장 큰 탱크 용량의 110% 이상'+(vol!==null&&!some(m=>m.units==='kg')?'(입력 용량 기준 '+prettyNumber(fmt(frac(vol.n*11n,vol.d*10n),0))+' L)':'')+', 높이 0.5~3m'+(volGe(10000000)?', 1,000만 L 이상 탱크마다 간막이 둑':'')+(some(NEEDS_ID([30]))?'. 이황화탄소는 제외':''),!oil);
  put('탱크설비',vent+'자동계량장치, 주입구·밸브·배수관 기준');
 }
 if(id==='4')put('탱크설비','탱크전용실, '+vent+'자동계량장치, 유출방지 문턱과 집유설비. 용량은 40배 이하(제4석유류·동식물유류 외 제4류는 2만 L 이하)');
 if(id==='5')put('탱크설비','누설검사관 4개소 이상(이중벽탱크는 누설감지설비), '+vent+'과충전방지장치, 자동계량장치, 탱크전용실 또는 법정 매설구조');
 if(id==='6')put('탱크설비',vent+'600L 이하, 3기 이하, 같은 품질의 위험물은 1기만');
 if(id==='7')put('차량설비','4,000L 이하마다 칸막이, 칸마다 안전장치·방파판, 방호틀·측면틀, 배출밸브 폐쇄장치'+(some(NEEDS_ID([30,31,32,34,35]))?', 접지도선':M.length?'':', 특수인화물·제1·2석유류는 접지도선'));
 if(id==='8'){const e=[];if(some(M_ANNEX11))e.push('살수설비 등');if(some(NEEDS_ID([31,32,33])))e.push('배수구와 집유설비'+(some(NEEDS_ID([31]))?'(유분리장치 포함)':''));if(some(NEEDS_ID([51,52])))e.push('햇빛을 가리는 천막 등');put('시설설비',['경계표시(울타리 기능)',...e].join(', '))}
 if(id==='9')put('시설설비','지하수위 관측공, 계량구와 자동계량장치, 침출수 배수시설과 유분리장치');
 if(id==='10')put('시설설비','고정주유설비, 배수구·집유설비·유분리장치, 높이 2m 이상 담 또는 벽(출입 쪽 제외). 전용탱크는 5만 L 이하');
 if(id==='11')put('시설설비','건축물 1층, 내화구조 격벽, 방화문. 배합실은 6~15㎡에 집유설비·증기 배출설비'+(over(40)?'. 40배를 넘으면 판매취급소로 둘 수 없음':''));
 if(id==='12')put('배관설비','운전상태 감시장치, 안전제어·압력안전장치, 누설검지장치, 긴급차단밸브, 지진감지장치, 비상전원');
 // 7. 표지
 const signs=[];if(some(isG('제4류','제5류'))||some(NEEDS_ID([18]))||some(isG('제3류')))signs.push('화기엄금');if(some(m=>m.group==='제2류'&&m.id!=='18'))signs.push('화기주의');if(some(M_WATER))signs.push('물기엄금');
 put('표지',id==='7'?'위험성 표지, 상치장소 표시, 금연구역 표지':'시설 표지, 방화 게시판'+(signs.length?'('+signs.join('·')+')':'')+(id==='10'?', 주유중엔진정지':'')+', 금연구역 표지');
 if(id==='13')ask('별표 16 특례 유형(도장·세정·보일러·충전·유압 등)이면 공지·구조 기준이 달라짐');
 if(some(NEEDS_ID([4])))ask('알칼리금속의 과산화물이면 물기엄금 게시판, 물·포 소화설비 부적응');
 const changed=['별표 17','별표 '+x.annex].flatMap(p=>changesOf('R',p)).filter(z=>z.ef<=D&&z.kind!=='wording');
 return {facility:x.name,annex:x.annex,ratio:N,volume:vol,level:lv,rows,asks,changed};
}
function needsBlock(c){
 const n=facilityNeeds(c);if(!n)return '';
 const cond=[n.facility,n.ratio===null?'배수 미입력':prettyNumber(fmt(n.ratio,2))+'배',n.volume===null?'':'탱크 '+prettyNumber(fmt(n.volume,0))+' L'].filter(Boolean).join(' · ');
 return '<section class="needs" aria-label="이 조건에서 설치할 것"><h4>이 조건에서 설치할 것</h4><p class="needs-cond">'+esc(cond)+'</p>'+
 (n.changed.length?note('개정된 '+n.changed.map(z=>z.part+'('+kday(z.ef)+' 시행)').join(', ')+'이 있습니다. 아래는 개정 전 기준이니 원문을 먼저 확인하세요.','bad'):'')+
 '<dl>'+n.rows.map(r=>'<div><dt>'+esc(r.k)+(r.open?' <span class="needs-open">확인 필요</span>':'')+'</dt><dd>'+esc(r.v)+'</dd></div>').join('')+'</dl>'+
 (n.asks.length?'<div class="needs-asks"><strong>더 확인할 조건</strong><ul>'+n.asks.map(a=>'<li>'+esc(a)+'</li>').join('')+'</ul></div>':'')+
 '<p class="needs-foot">주요 설비만 요약했습니다. 전기설비 장소는 100㎡마다 소형수동식소화기 1개 이상을 더합니다. 세부 기준과 특례는 별표 '+n.annex+', 별표 17 원문으로 확정하세요.</p></section>';
}

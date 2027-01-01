/* 제조소등 조건(시설 유형·배수·품명·탱크 용량)별로 설치·확보할 것 요약.
   근거: 시행규칙 제41~43조, 별표 4~17 (2026-07-01 시행본 원문 대조).
   입력한 조건에 해당하는 것만 보여 준다. 면적·높이처럼 품목만으로 알 수 없는 것은 「시설 조건」(condsFor)에서 고르게 하고,
   고르지 않은 조건은 해당 없음으로 보고 그 이름만 한 줄로 알린다(miss). */
const NEEDS_ID=ids=>m=>ids.includes(Number(m.id));
const isG=(...gs)=>m=>gs.includes(m.group);
const M_FLASH70=NEEDS_ID([36,37,38,39]),M_VAPOR=NEEDS_ID([18,30,31,32,33,34,35]),M_WATER=NEEDS_ID([19,20,21,22,24,25,26,27,28]),M_ANNEX11=NEEDS_ID([18,31,32,33]),M_METAL=NEEDS_ID([14,15,16]),M_PEROX=NEEDS_ID([4,10]),M_THIRD=NEEDS_ID([24,25,26,27,28,29]);
// 물이 스며들지 않는 바닥(별표 5 Ⅰ제11호): 알칼리금속의 과산화물, 철분·금속분·마그네슘, 금수성물질, 제4류
const hasMetal=(c,some)=>some(M_METAL)||some(NEEDS_ID([17]))&&condOf(c,'metal')==='yes';
const waterFloor=(c,some)=>some(isG('제4류'))||some(M_WATER)||hasMetal(c,some)||some(NEEDS_ID([29]))&&condOf(c,'third')!=='p'||some(M_PEROX)&&condOf(c,'alkali')==='yes';
// 고체위험물만(별표 17): 제1·2류는 정의상 고체, 제3·5류는 고른 조건으로 가린다
const solidOnly=(c,B)=>B.all(isG('제1류','제2류'))||B.all(isG('제1류','제2류','제3류','제5류'))&&condOf(c,'solid')==='yes';
// 배수 구간표: [이하 배수, 너비…]. 마지막 줄은 초과 구간.
const GAP={'1':[[10,3],[0,5]],'2':[[5,0,.5],[10,1,1.5],[20,2,3],[50,3,5],[200,5,10],[0,10,15]],'3':[[500,3],[1000,5],[2000,9],[3000,12],[4000,15]],'8':[[10,3],[20,5],[50,9],[200,12],[0,15]]};
// 지정과산화물(제5류 유기과산화물과 그 함유품 중 지정수량 10kg) 옥내저장소: 별표 5 부표 1·2. [배수 이하, 담·토제 있음, 없음]
const DESIG_SAFE=[[10,[20,40],[30,50],[50,60]],[20,[22,45],[33,55],[54,65]],[40,[24,50],[36,60],[58,70]],[60,[27,55],[39,65],[62,75]],[90,[32,65],[45,75],[70,85]],[150,[37,75],[51,85],[79,95]],[300,[42,85],[57,95],[87,105]],[0,[47,95],[66,110],[100,120]]];
const DESIG_GAP=[[5,'3',10],[10,'5',15],[20,'6.5',20],[40,'8',25],[60,'10',30],[90,'11.5',35],[150,'13',40],[300,'15',45],[0,'16.5',50]];
const upRow=(t,N)=>t.find(r=>!r[0]||cmp(N,integer(r[0]))<=0);
const isDesig=(c,items)=>c.facility==='2'&&items.some(i=>i.d===10&&(i.m.id==='40'||i.m.id==='50'&&condOf(c,'desig')==='yes'));
// 별표 5 Ⅱ~Ⅳ 특례(다층·복합용도·소규모)를 쓸 수 없는 위험물
const noEase=(c,items)=>isDesig(c,items)||items.some(i=>['21','22'].includes(i.m.id));
// 하이드록실아민등의 배수(별표 4 Ⅻ제4호). 1배 이상이면 식으로 안전거리를 계산한다.
const hydroxN=items=>{const a=items.filter(i=>['47','48'].includes(i.m.id)).reduce((s,i)=>add(s,i.v),integer(0));return cmp(a,integer(1))>=0?a:null};
const hydroxDist=n=>(Math.ceil(51.1*Math.cbrt(Number(n.n)/Number(n.d))*10)/10).toFixed(1);
const gapRow=(id,N)=>GAP[id].find(r=>!r[0]||cmp(N,integer(r[0]))<=0);
const upTo1=v=>{const n=(v.n*10n+v.d-1n)/v.d;return prettyNumber(String(n/10n))+(n%10n?'.'+n%10n:'')};
// ----- 시설 조건: 품목·수량만으로 알 수 없어 사용자가 고르는 것 -----
const YN=[['yes','예'],['no','아니오']],condRaw=(c,k)=>c.cond?.[k]||(k==='spt'&&c.cond?.chem==='yes'?'chem':'');
// 「모름」(unk)은 판정할 때 고르지 않은 것과 같게 보고, 달라질 수 있는 결과를 altCases로 따로 보여 준다.
const condOf=(c,k)=>{const v=condRaw(c,k);return v==='unk'?'':v},NO_UNK=['gasType','spt'];
const needsBase=c=>{const dr=dutyRatio(c),N=dr.total,items=dr.r?dr.r.items:[],M=items.map(i=>i.m),all=fn=>M.length>0&&M.every(fn),some=fn=>M.some(fn),ge=n=>N!==null&&cmp(N,integer(n))>=0,over=n=>N!==null&&cmp(N,integer(n))>0,vol=['3','4','5','9'].includes(c.facility)?liquidVolume(c,dr).value:null;
 return {dr,N,items,M,all,some,ge,over,vol,volGe:n=>vol!==null&&cmp(vol,integer(n))>=0,six:all(isG('제6류')),hi:all(M_FLASH70)}};
// 별표 17 Ⅰ제1호가목 옥내저장소: 인화성고체 외의 제2류 또는 인화점 70℃ 이상의 제4류만 저장하면 연면적·복합건축물 기준에서 뺀다
const isSolidOrHigh=m=>m.group==='제2류'&&m.id!=='18'||M_FLASH70(m);
function condsFor(c){
 const id=c.facility,out=[],put=(k,label,opts=YN)=>out.push({k,label,opts}),B=needsBase(c),Y=k=>condOf(c,k)==='yes',mix=[['no','없음'],['open','있음'],['sep','있음(내화구조로 개구부 없이 구획)']];
 if(!f(id))return out;
 if(['1','2','3','4','8','9','13'].includes(id)&&B.hi)put('hp',['2','8'].includes(id)?'인화점 100℃ 이상인 제4류만 저장':'인화점 100℃ 이상인 제4류만 100℃ 미만으로 저장·취급');
 if(id==='1'||id==='13'){
  put('floor','연면적 (㎡)',null);put('high','지반면에서 6m 이상 높이에 취급설비');
  if(B.ge(100)&&!Y('hp'))put('inside','옥내에서 지정수량 100배 이상 취급');
  if(id==='13'){put('mixed','같은 건축물에 다른 용도 부분',mix);put('sp16','별표 16 특례(분무도장·세정·열처리·보일러·유압·절삭·열매체유·화학실험) 적용');if(Y('sp16'))put('spt','적용할 특례',SP_TYPE.map(([k,t])=>[k,t]))}
  put('tank','지정수량 이상인 액체위험물 취급탱크');
 }
 if(id==='2'){
  put('floor','저장창고 연면적 (㎡)',null);put('multi','단층이 아닌 저장창고');if(!Y('multi'))put('high','처마높이 6m 이상');put('mixed','같은 건축물에 다른 용도 부분',mix);
  const a=dec(condOf(c,'floor'));if(a&&cmp(a,integer(150))>0)put('split','150㎡ 이내마다 불연재료로 개구부 없이 구획');
  if(B.items.some(i=>i.d===10&&i.m.id==='50'))put('desig','유기과산화물을 함유한 위험물(지정과산화물)');
  if(B.N!==null&&!B.over(50)&&!noEase(c,B.items))put('small','소규모 옥내저장소 특례(별표 5 Ⅳ제1호) 적용');put('proof','벽·기둥·바닥이 내화구조');
 }
 if((id==='3'||id==='9')&&B.ge(100)&&!B.all(isG('제1류','제2류'))&&B.all(isG('제1류','제2류','제3류','제5류')))put('solid','고체 상태의 위험물만 저장');
 if(id==='3'){if(!B.six&&!Y('hp')&&!(B.volGe(240000)&&!B.some(m=>m.units==='kg'))&&!(solidOnly(c,B)&&B.ge(100)))put('surf','액표면적 40㎡ 이상 또는 지반면에서 옆판 상단까지 6m 이상');if(B.M.length&&!B.some(isG('제4류'))&&B.some(isG('제3류','제5류'))&&!solidOnly(c,B))put('infl','인화성이 있는 액체')}
 if(id==='4'&&!B.six){if(!Y('hp'))put('surf','액표면적 40㎡ 이상 또는 바닥면에서 옆판 상단까지 6m 이상');put('multi','탱크전용실이 있는 건축물',[['no','단층'],['open','단층 아님'],['sep','단층 아님(내화구조로 개구부 없이 구획)']]);if(['open','sep'].includes(condOf(c,'multi')))put('up','탱크전용실이 2층 이상의 층에 있음');if(condOf(c,'multi')==='open'&&B.some(NEEDS_ID([34,35])))put('f38','인화점 38℃ 이상 70℃ 미만인 위험물을 5배 이상 저장')}
 if(id==='9'&&!B.six&&!Y('hp')&&!(solidOnly(c,B)&&B.ge(100)))put('surf','액표면적 40㎡ 이상');
 if(id==='8'){if(B.some(NEEDS_ID([13])))put('sulf','덩어리 황 경계표시 안의 면적 합계 (㎡)',null);if(B.some(NEEDS_ID([18])))put('f21','인화성고체의 인화점이 21℃ 미만')}
 if(id==='10'){put('gasType','주유취급소 종류',GAS_TYPE.map(([k,t])=>[k,t]));put('indoor','옥내주유취급소');put('a500','직원 외 출입 부분(사무소·정비·점포 등) 면적 합 500㎡ 초과');put('upper','2층 이상에 점포·휴게음식점·전시장')}
 if(['1','8','12','13'].includes(id)&&fireGrade(c,B).lv==='Ⅰ')put('smoke','화재 때 연기가 찰 우려가 있는 장소');
 if(B.some(M_PEROX))put('alkali','알칼리금속의 과산화물(함유한 것 포함)');
 if(B.some(NEEDS_ID([17])))put('metal','철분·금속분·마그네슘을 함유한 위험물');
 if(id!=='7'&&B.some(M_THIRD))put('third','제3류의 성질(칼륨·나트륨·알킬류·황린 외)',[['w','금수성물질'],['p','자연발화성물질'],['b','둘 다 해당']]);
 return out;
}
// 소화난이도등급(별표 17 Ⅰ제1호~제3호가목). 해당하는 기준을 by에 적는다.
function fireGrade(c,B=needsBase(c)){
 const id=c.facility,Y=k=>condOf(c,k)==='yes',V=k=>condOf(c,k),{N,all,some,ge,over,six,items,volGe}=B,hp=B.hi&&Y('hp'),ar=dec(V('floor')),big=n=>ar&&cmp(ar,integer(n))>=0,g1=[],g2=[],r=(lv,by)=>({lv,by});
 const end=(why='Ⅰ·Ⅱ 기준 미만')=>g1.length?r('Ⅰ',g1.join(', ')):g2.length?r('Ⅱ',g2.join(', ')):N===null?r('',''):r('Ⅲ',why);
 if(id==='1'||id==='13'){
  if(ge(100)&&!hp)g1.push('100배 이상');if(big(1000))g1.push('연면적 1,000㎡ 이상');if(Y('high')&&!hp)g1.push('6m 이상 높이의 취급설비');if(id==='13'&&V('mixed')==='open'&&!hp&&!(Y('sp16')&&V('spt')==='chem'))g1.push('다른 용도가 함께 있는 건축물');
  if(ge(10)&&!hp)g2.push('10배 이상');if(big(600))g2.push('연면적 600㎡ 이상');if(id==='13'&&Y('sp16')&&!hp&&!(spOf(c)&&!spValid(c)))g2.push('별표 16 특례 시설');return end(hp&&ge(10)?'고인화점위험물만 저장·취급':'10배 미만');
 }
 if(id==='2'){
  const wide=ar&&cmp(ar,integer(150))>0,ex=all(isSolidOrHigh);
  if(ge(150)&&!hp)g1.push('150배 이상');if(wide&&!ex&&!Y('split'))g1.push('연면적 150㎡ 초과');if(Y('high')&&!Y('multi'))g1.push('처마높이 6m 이상 단층');if(V('mixed')==='open'&&!ex)g1.push('다른 용도가 함께 있는 건축물');
  if(ge(10)&&!hp)g2.push('10배 이상');if(wide)g2.push('연면적 150㎡ 초과');if(Y('multi'))g2.push('단층이 아닌 저장창고');if(['open','sep'].includes(V('mixed')))g2.push('복합용도 건축물');if(Y('small'))g2.push('소규모 특례 시설');return end(hp&&ge(10)?'고인화점위험물만 저장·취급':'10배 미만');
 }
 if(id==='3'||id==='4'){
  if(six)return r('Ⅲ','제6류만 저장');if(hp)return r('Ⅲ','고인화점위험물만 100℃ 미만으로 저장');
  if(id==='3'&&volGe(240000)&&!some(m=>m.units==='kg'))g1.push('24만 L 이상 지상탱크는 액표면적 40㎡ 이상이거나 높이 6m 이상');
  else if(Y('surf'))g1.push('액표면적 40㎡ 이상 또는 높이 6m 이상');
  if(id==='3'&&solidOnly(c,B)&&ge(100))g1.push('고체위험물 100배 이상');if(id==='4'&&V('multi')==='open'&&Y('f38'))g1.push('단층이 아닌 건축물에 인화점 38℃ 이상 70℃ 미만 5배 이상');
  return g1.length?end():r('Ⅱ','Ⅰ등급이 아닌 탱크');
 }
 if(id==='8'){
  const s=B.dr.r?items.filter(i=>M_ANNEX11(i.m)&&!(i.m.id==='18'&&V('f21')==='no')).reduce((a,i)=>add(a,i.v),integer(0)):null,sGe=n=>s&&cmp(s,integer(n))>=0,sulf=some(NEEDS_ID([13])),sa=sulf?dec(V('sulf')):null,sBig=n=>sa&&cmp(sa,integer(n))>=0,rest=items.filter(i=>i.m.id!=='13').reduce((a,i)=>add(a,i.v),integer(0));
  if(sGe(100))g1.push('제1석유류·알코올류·인화성고체 100배 이상');if(sBig(100))g1.push('덩어리 황 면적 100㎡ 이상');
  if(sGe(10))g2.push('제1석유류·알코올류·인화성고체 10배 이상');if(sBig(5))g2.push('덩어리 황 면적 5㎡ 이상');if(B.dr.r?cmp(rest,integer(100))>=0&&!hp:ge(100))g2.push('100배 이상');return end();
 }
 if(id==='9')return solidOnly(c,B)&&ge(100)?r('Ⅰ','고체위험물 100배 이상'):!six&&!hp&&Y('surf')?r('Ⅰ','액표면적 40㎡ 이상'):r('Ⅲ','Ⅰ등급 기준 미만');
 if(id==='10')return Y('a500')?r('Ⅰ','직원 외 출입 부분 500㎡ 초과'):Y('indoor')?r('Ⅱ','옥내주유취급소'):r('Ⅲ','옥내주유취급소가 아님');
 if(id==='11')return N===null?r('',''):over(20)?r('Ⅱ','제2종 판매취급소'):r('Ⅲ','제1종 판매취급소');
 if(id==='12')return r('Ⅰ','이송취급소는 모두 해당');
 return r('Ⅲ','시설 유형 전체');
}
// 아직 고르지 않은 조건. 결과에는 해당 없음으로 반영되므로 이름을 알려 준다.
const condMiss=c=>[...(needsBase(c).N===null?['최대수량']:[]),...condsFor(c).filter(x=>!condRaw(c,x.k)&&x.k!=='proof').map(x=>x.label.replace(/ \(㎡\)$/,''))];
const missText=a=>a.length?'<p class="cond-miss"><b>아직 넣지 않은 조건</b><span>'+a.map(esc).join(', ')+'</span><small>해당 없음으로 보고 판정했습니다. 해당하면 「해당하는 조건 고르기」에서 고르세요.</small></p>':'';
// 시설 조건 입력. 시설에 필요한 것만 나온다.
const condShow=c=>!!f(c.facility)&&!isMinor(c)&&!isSmall(c)&&!isIllegal(c)&&(isTemp(c)||c.permitMode==='temp'?isTemp(c):!inTask(c)||TASK_NEEDS.includes(c.task));
function condFields(c){
 const L=condShow(c)?condsFor(c):[];if(!L.length)return '';
 return '<section class="conds wide" aria-label="시설 조건"><h3>해당하는 조건 고르기</h3><p class="muted">고른 조건에 맞는 기준만 아래에 나옵니다.</p>'+L.map(({k,label,opts})=>{const v=condRaw(c,k),id='cond-'+k,unk=v==='unk',dk='<button type="button" data-cond="'+k+'" data-v="unk" aria-pressed="'+unk+'" class="'+(unk?'on':'')+'">모름</button>';
  return '<div class="cond'+(opts===YN?' yn':'')+'"><span id="'+id+'">'+esc(label)+'</span>'+(opts===null?'<div class="seg"><input type="text" inputmode="decimal" maxlength="12" aria-labelledby="'+id+'" data-cond="'+k+'" value="'+esc(unk?'':v)+'" placeholder="예: 300">'+dk+'</div>':opts===YN?'<div class="seg" role="group" aria-labelledby="'+id+'">'+YN.map(([a,t])=>'<button type="button" data-cond="'+k+'" data-v="'+a+'" aria-pressed="'+(v===a)+'" class="'+(v===a?'on':'')+'">'+t+'</button>').join('')+dk+'</div>':'<select aria-labelledby="'+id+'" data-cond="'+k+'"><option value="">선택하세요</option>'+opts.map(([a,t])=>'<option value="'+a+'"'+(a===v?' selected':'')+'>'+esc(t)+'</option>').join('')+(NO_UNK.includes(k)?'':'<option value="unk"'+(unk?' selected':'')+'>모름</option>')+'</select>')+'</div>'}).join('')+'</section>';
}
function setCond(c,k,v){const o={...c.cond};if(v)o[k]=v;else delete o[k];c.cond=o;syncTiming(c);resetChecks(c)}
function bindConds(c){main.querySelectorAll('[data-cond]').forEach(el=>{const k=el.dataset.cond;
 if(el.tagName==='BUTTON')el.addEventListener('click',()=>{setCond(c,k,condRaw(c,k)===el.dataset.v?'':el.dataset.v);render();main.querySelector('[data-cond="'+k+'"][data-v="'+el.dataset.v+'"]')?.focus({preventScroll:true})});
 else if(el.tagName==='SELECT')el.addEventListener('change',()=>{setCond(c,k,el.value);render()});
 else{el.addEventListener('input',()=>{setCond(c,k,el.value.trim());const u=el.nextElementSibling;u?.classList.remove('on');u?.setAttribute('aria-pressed','false');refreshBasic(c)});el.addEventListener('change',()=>{const n=condsFor(c).length;if(n!==main.querySelectorAll('.cond').length)render()})}})}
// ----- 「모름」으로 고른 조건: 확인하면 결과가 어떻게 달라지는지 그 조건을 대신 넣어 다시 판정해 본다 -----
// 이 조건들은 고르지 않으면 두 경우의 기준이 결과에 이미 함께 나온다.
const UNK_BOTH=['proof','infl','up','third'];
const UNK_WHEN={'mixed|open':'다른 용도 부분과 내화구조로 구획하지 않은 건축물','mixed|sep':'다른 용도 부분과 내화구조로 개구부 없이 구획한 건축물','multi|open':'단층이 아니고 내화구조로 구획하지 않은 건축물의 탱크전용실','multi|sep':'단층이 아니고 내화구조로 개구부 없이 구획한 건축물의 탱크전용실','f21|no':'인화성고체의 인화점이 21℃ 이상'};
const UNK_ANY={mixed:'다른 용도 부분이 함께 있는 건축물',multi:'단층이 아닌 건축물의 탱크전용실'};
// 구획한 경우와 하지 않은 경우의 결과가 같으면 하나로 줄여 적는다.
const unkWhen=w=>[...new Set(w.map(x=>UNK_ANY[x.k]&&['open','sep'].every(o=>w.some(y=>y.when===UNK_WHEN[x.k+'|'+o]))?UNK_ANY[x.k]:x.when))].join(' 또는 ');
const unkList=c=>condShow(c)?condsFor(c).filter(x=>condRaw(c,x.k)==='unk'):[];
const altMemo=new Map();
function altCases(c){
 const U=unkList(c);if(!U.length)return [];
 const known=Object.fromEntries(Object.entries(c.cond||{}).filter(([,v])=>v!=='unk')),out=[],add=(k,v,when,more={})=>out.push({k,when,c:{...c,cond:{...known,[k]:v,...more}}});
 for(const {k,label,opts} of U){if(UNK_BOTH.includes(k))continue;
  if(k==='floor'){if(c.facility==='2'){add(k,'150.1','연면적 150㎡ 초과');add(k,'500','연면적 500㎡ 이상')}else for(const n of [500,600,1000])add(k,String(n),'연면적 '+num(n)+'㎡ 이상')}
  else if(k==='sulf')for(const n of [5,100])add(k,String(n),'덩어리 황 면적 합계 '+n+'㎡ 이상');
  else if(opts===YN){const v=k==='f21'?'no':'yes';add(k,v,UNK_WHEN[k+'|'+v]||label)}
  else for(const [v] of opts)if(UNK_WHEN[k+'|'+v])add(k,v,UNK_WHEN[k+'|'+v]);
  // 단층인지 모르면 인화점 조건은 아직 물을 수 없으므로 함께 해당하는 경우를 따로 본다.
  if(k==='multi'&&c.facility==='4'){const B=needsBase(c);if(B.some(NEEDS_ID([34,35]))&&B.ge(5))add(k,'open','단층이 아니고 내화구조로 구획하지 않은 건축물에 인화점 38℃ 이상 70℃ 미만을 5배 이상 저장',{f38:'yes'})}
 }
 // 세 조건에 모두 해당할 때만 달라지는 것은 별표 5 Ⅶ의 고인화점 특례 하나뿐이다.
 if(c.facility==='2'&&['hp','high','small'].every(k=>U.some(x=>x.k===k))){const L=k=>U.find(x=>x.k===k).label;add('hp','yes',L('hp')+'이면서 '+L('small')+'이면서 '+L('high'),{high:'yes',small:'yes'});out.at(-1).solo=1}
 return out}
// 괄호 속 판정 이유는 조건과 겹치므로 떼고, 이유만 다른 줄은 같은 결과로 본다.
const unkTidy=l=>l.replace(/(소화난이도 [ⅠⅡⅢ])\([^)]*\)/,'$1').replace(/(자동화재탐지설비)\((?:지정수량|연면적|옥내|다른|처마|단층|100배).*\)$/,'$1').replace(/의무 대상 아님\(.*?\)\. 다만 별표 17의 기준\(.*\)에는 해당하므로, 의무는 아니어도 /,'의무는 아니지만 ').replace(/\. 소규모 특례\(별표 5 Ⅳ\) 별도/,'').replace(/\. 벽·기둥·바닥·보·지붕이 내화구조이고.*$/,'');
// base와 alts=[{k,when,text}]를 견줘 새로 나오는 줄만 [조건들, 줄]로 묶는다.
function unkDiff(base,alts){
 const has=new Set(String(base||'').split('\n').map(unkTidy)),M=new Map();
 for(const a of alts)for(const l of String(a.text||'').split('\n').map(unkTidy)){if(!l||has.has(l))continue;const w=M.get(l)||M.set(l,[]).get(l);if(!w.some(x=>x.k===a.k&&a.k!=='mixed'&&a.k!=='multi'))w.push(a)}
 return [...M].map(([l,w])=>[unkWhen(w),l])}
// 두 조건에 모두 해당할 때만 달라지는 결과. 하나씩 넣은 결과로 알 수 있는 줄은 뺀다.
function altPairs(c,A){
 const out=[];
 for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){if(A[i].k===A[j].k||A[i].solo||A[j].solo)continue;const x={...c,cond:{...A[i].c.cond,...A[j].c.cond}},q=condsFor(x).map(y=>y.k);if(q.includes(A[i].k)&&q.includes(A[j].k))out.push({i,j,c:x})}
 return out}
const unkSent=l=>/ 설치 대상이라 설계도서 제출$/.test(l)?l.replace(/ 설치 대상이라 설계도서 제출$/,'').split(', '):l.split(/(?<=[가-힣)\]ⅠⅡⅢ])\. (?=\S)/),unkRank=l=>'ⅢⅡⅠ'.indexOf((l.match(/소화난이도 ([ⅠⅡⅢ])/)||[])[1]||'-'),unkHead=l=>/소화난이도 [ⅠⅡⅢ]/.test(l)?'소화난이도':(l.match(/^([^:.]{2,46}): /)||[])[1]||'';
function unkPair(base,A,P,one){
 const L=t=>String(t||'').split('\n').map(unkTidy).filter(Boolean),B=L(base),bs=new Set(B.flatMap(unkSent)),M=new Map();
 for(const p of P){const now=L(p.text);if(!now.length)continue;const S=[A[p.i],A[p.j]].map(a=>L(a.text)),all=new Set([...bs,...S.flat().flatMap(unkSent)]);
  for(const l of now){const ls=unkSent(l),h=unkHead(l),clash=S.flat().some(y=>!B.includes(y)&&y!==l&&(one||h&&unkHead(y)===h)&&unkRank(l)<=unkRank(y)&&unkSent(y).some(z=>!bs.has(z)&&!ls.includes(z)));
   if(!clash&&ls.every(z=>all.has(z)))continue;
   const w=M.get(l)||M.set(l,[]).get(l),a=A[p.i],b=A[p.j];same=(x,y)=>x.k===y.k&&(!UNK_ANY[x.k]||x.when===y.when);if(!w.some(([x,y])=>same(x,a)&&same(y,b)))w.push([a,b])}}
 const out=[];
 for(const [l,w] of M)for(let rest=w;rest.length;){const n={};rest.flat().forEach(x=>n[x.when]=(n[x.when]||0)+1);const top=Object.keys(n).reduce((a,b)=>n[b]>n[a]?b:a),hit=rest.filter(x=>x.some(y=>y.when===top));rest=rest.filter(x=>!hit.includes(x));out.push([top+'이면서 '+unkWhen(hit.map(x=>x.find(y=>y.when!==top))),l])}
 return out}
// 설치 기준 표의 줄 이름 → 달라질 수 있는 결과
function needsAlt(c,n){
 const A=altCases(c);if(!A.length)return {by:{},extra:[]};
 const R=A.map(a=>({...a,rows:Object.fromEntries((facilityNeeds(a.c)?.rows||[]).map(r=>[r.k,r.v])),duty:legalDuties(a.c)})),P=altPairs(c,A).map(p=>({...p,rows:Object.fromEntries((facilityNeeds(p.c)?.rows||[]).map(r=>[r.k,r.v]))})),keys=[...new Set([...n.rows.map(r=>r.k),...[...R,...P].flatMap(a=>Object.keys(a.rows))])],by={},base=legalDuties(c);
 for(const k of keys){const v=n.rows.find(r=>r.k===k)?.v,T=L=>L.filter(a=>!a.solo||k==='고인화점 특례').map(a=>({...a,text:a.rows[k]})),d=[...unkDiff(v,T(R)),...unkPair(v,T(R),T(P),['소화설비','경보설비'].includes(k))];if(d.length)by[k]=d}
 for(const d of base)if(d.status!=='yes'){const w=R.filter(a=>a.duty.find(y=>y.id===d.id)?.status==='yes');if(w.length)by[d.name]=[[unkWhen(w),w[0].duty.find(y=>y.id===d.id).why]]}
 return {by,extra:Object.keys(by).filter(k=>!n.rows.some(r=>r.k===k&&!r.open))}}
const unkBox=d=>'<div class="unk"><b>확인하면 달라질 수 있음</b>'+d.map(([w,l])=>'<div><strong>'+esc(w)+'에 해당하면</strong>'+richBody(plainRatio(l))+'</div>').join('')+'</div>';
// 체크리스트: 같은 항목의 설명을 견줘 달라질 수 있는 줄을 덧붙인다. 그 조건에서만 생기는 항목도 넣는다.
function withUnk(c,make){
 const L=make(c),A=altCases(c).filter(a=>!a.solo);if(!A.length)return L;
 const key=JSON.stringify([c.task,c.inspectV,c.basis,c.permitMode,c.facility,c.cond,c.materials,c.samePlace,c.buried,c.gen,c.liquid,c.siteIV,c.manualRatio,c.start,c.period,c.extension,c.previousQty,c.exception,c.eventDate,c.eventType]);
 let R=altMemo.get(key);if(!R){if(altMemo.size>20)altMemo.clear();const list=x=>make(x).map(y=>({...y,ms:null}));R={A:A.map(a=>({k:a.k,when:a.when,list:list(a.c)})),P:altPairs(c,A).map(p=>({i:p.i,j:p.j,list:list(p.c)}))};altMemo.set(key,R)}
 const ids=new Set(L.map(x=>x.id)),out=L.slice(),T=(L,id)=>L.map(a=>({...a,text:a.list.find(x=>x.id===id)?.hint})),note=(base,id)=>[...unkDiff(base,T(R.A,id)),...unkPair(base,T(R.A,id),T(R.P,id))].filter(([,l])=>!l.startsWith(EXEMPT)).map(([w,l])=>w+'에 해당하면: '+l);
 for(let i=0;i<out.length;i++){const N=note(out[i].hint,out[i].id);if(!N.length)continue;const h=(out[i].hint||'').split('\n'),e=h.at(-1).startsWith(EXEMPT)?[h.pop()]:[];out[i]={...out[i],hint:[...h,...N,...e].filter(Boolean).join('\n')}}
 for(const a of [...R.A,...R.P])a.list.forEach((x,i)=>{if(ids.has(x.id))return;ids.add(x.id);const N=note('',x.id);if(!N.length)return;const prev=a.list.slice(0,i).reverse().find(y=>out.some(z=>z.id===y.id)),at=prev?out.findIndex(z=>z.id===prev.id)+1:0;out.splice(at,0,{...x,hint:N.join('\n')})});
 return out}
// 별표 16 특례 유형: [값, 이름, 배수 한도(미만), 품명 조건, 구조 기준]
const SP_BOX='벽·기둥·바닥·보와 지붕(상층이 있으면 상층 바닥) 내화구조, 다른 부분과 두께 70mm 이상 철근콘크리트조 등으로 구획, 지하층·창 금지, 60분 이상 방화문, 스며들지 않는 바닥과 집유설비, 채광·조명·환기설비, 증기·미분 배출설비, 환기·배출설비에 방화댐퍼',SP_SMALL='. 10배 미만이면 천장이 없는 불연재료 단층 건축물에 설비를 고정하고 주위 공지 3m 이상을 두는 등의 기준도 가능';
const SP_TYPE=[['paint','분무도장작업등',30,m=>m.group==='제2류'||m.group==='제4류'&&m.id!=='30','별표 16 Ⅱ',SP_BOX],
['wash','세정작업',30,m=>NEEDS_ID([34,35,36,37,38,39])(m),'별표 16 Ⅲ',SP_BOX+', 취급탱크 방유턱, 과열 방지장치'+SP_SMALL],
['heat','열처리작업등',30,M_FLASH70,'별표 16 Ⅳ',SP_BOX.replace('와 지붕(상층이 있으면 상층 바닥)','')+', 상층 바닥 내화구조(상층이 없으면 지붕 불연재료), 위험온도 경보장치'+SP_SMALL],
['burner','보일러등',30,m=>NEEDS_ID([34,35,36,37,38,39])(m),'별표 16 Ⅴ',SP_BOX.replace('와 지붕(상층이 있으면 상층 바닥)','').replace('지하층·창 금지','창 금지')+', 상층 바닥 내화구조(상층이 없으면 지붕 불연재료), 지진·정전 등 긴급 시 자동 공급차단장치, 취급탱크 총용량 지정수량 미만과 방유턱'+SP_SMALL+'. 10배 미만은 내화구조 건축물 옥상 설치 기준도 있음'],
['hyd','유압장치등',50,M_FLASH70,'별표 16 Ⅷ','불연재료 단층 건축물(연소 우려가 있는 외벽은 내화구조, 30분 이상 방화문, 망입유리) 또는 벽·기둥·바닥·보 내화구조(상층 바닥 내화구조, 상층이 없으면 지붕 불연재료, 창 금지, 60분 이상 방화문). 설비 고정, 탱크 방유턱 또는 문턱, 집유설비, 환기·배출설비에 방화댐퍼. 30배 미만이면 설비 주위 공지 3m 이상을 두는 기준도 가능'],
['cut','절삭장치등',30,M_FLASH70,'별표 16 Ⅸ','벽·기둥·바닥·보 내화구조, 상층 바닥 내화구조(상층이 없으면 지붕 불연재료), 지하층·창 금지, 60분 이상 방화문, 집유설비, 환기·배출설비에 방화댐퍼, 탱크 방유턱 또는 문턱'+SP_SMALL],
['oil','열매체유 순환',30,M_FLASH70,'별표 16 Ⅹ',SP_BOX.replace('와 지붕(상층이 있으면 상층 바닥)','')+', 상층 바닥 내화구조(상층이 없으면 지붕 불연재료), 체적팽창에 따른 누설 방지 구조, 취급탱크 방유턱, 과열 방지장치'],
['chem','화학실험',30,m=>!NEEDS_ID([21,22,47,48])(m),'별표 16 Ⅹ의2','내화구조 건축물의 지하층 외의 층, 전부 내화구조, 다른 용도(복도 제외)와의 벽에 창·출입구 금지, 망입유리 또는 방화유리, 자동폐쇄식 60분 이상 방화문, 배출덕트 관통부에 방화댐퍼, 보관설비 외장 불연재료. 제3류 자연발화성물질·제5류 보관설비는 금속 외장, 보냉장치, 밀폐형 구조. 아세트알데하이드등은 특례 제외']];
// 특례를 갖추면 적용하지 않는 별표 4의 부
const SP_COND={wash:'인화점 40℃ 이상 제4류만',heat:'인화점 70℃ 이상 제4류만',burner:'인화점 38℃ 이상 제4류만',paint:'제2류 또는 제4류(특수인화물 제외)',hyd:'고인화점위험물만 100℃ 미만으로',cut:'고인화점위험물만 100℃ 미만으로',oil:'고인화점위험물만'};
const SP_OFF={hyd:['Ⅳ','Ⅴ','Ⅵ','Ⅷ제6호','Ⅷ제7호'],cut:['Ⅳ','Ⅷ제6호','Ⅷ제7호'],chem:['Ⅳ','Ⅴ','Ⅵ','Ⅶ','Ⅷ','Ⅸ','Ⅹ']};
const spValid=c=>{const B=needsBase(c);return !!spOf(c)&&!/쓸 수 없음/.test(spText(c,B.N,B.M))};
const spOff=(c,part)=>spValid(c)&&(SP_OFF[spOf(c)[0]]||['Ⅳ','Ⅴ','Ⅵ']).some(p=>part===p||part.startsWith(p+'제'));
const spOf=c=>c.facility==='13'&&condOf(c,'sp16')==='yes'?SP_TYPE.find(x=>x[0]===condOf(c,'spt'))||null:null;
// 특례 구조 기준 한 줄. 배수나 품명이 특례 조건을 벗어나면 먼저 알린다.
function spText(c,N,M){const t=spOf(c);if(!t)return '';const bad=[N!==null&&cmp(N,integer(t[2]))>=0?'지정수량 '+t[2]+'배 미만이 아님':'',M.some(m=>!t[3](m))?'입력한 품명이 특례 대상이 아님':''].filter(Boolean);return bad.length?t[1]+' 특례('+t[4]+')를 쓸 수 없음: '+bad.join(', '):t[1]+' 특례('+t[4]+(SP_COND[t[0]]?', '+SP_COND[t[0]]:'')+', '+t[2]+'배 미만): '+t[5]}
// 주유취급소 종류별로 적용하지 않는 별표 13의 부
const GAS_TYPE=[['normal','일반'],['highway','고속국도'],['own','자가용'],['ship','선박'],['air','항공기'],['rail','철도']];
const GAS_OFF={own:['Ⅰ제1호'],ship:['Ⅰ제1호','Ⅲ','Ⅳ제3호','Ⅶ'],air:['Ⅰ','Ⅱ','Ⅲ','Ⅳ제3호','Ⅶ','Ⅷ'],rail:['Ⅰ','Ⅱ','Ⅲ','Ⅳ','Ⅴ','Ⅵ','Ⅶ','Ⅷ']};
const GAS_RULE={own:'자가용: 주유공지 너비 15m·길이 6m 기준은 적용하지 않음(별표 13 ⅩⅢ)',highway:'고속국도: 전용탱크 6만 L까지 가능(별표 13 ⅩⅡ)',ship:'선박: 선박에 직접 주유할 공지와 계류시설, 콘크리트 등 포장, 배수구와 유분리장치, 유출 때 회수 등 응급조치 설비(별표 13 ⅩⅣ). 수상구조물에 설치하면 별도 기준',air:'항공기: 직접 주유할 공지와 콘크리트 등 포장, 배수구와 유분리장치, 긴급 이송정지장치, 접지전극(별표 13 Ⅹ)',rail:'철도: 직접 주유할 공지, 누설 우려 부분 포장, 배수구와 유분리장치(별표 13 ⅩⅠ)'};
const gasOff=(c,part)=>c.facility==='10'&&(GAS_OFF[condOf(c,'gasType')]||[]).some(p=>part===p||part.startsWith(p+'제')||part.startsWith(p)&&!/[ⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩ]/.test(part.slice(p.length,p.length+1)));
// 옥내저장소의 구조 유형: 복합용도(별표 5 Ⅲ), 다층(Ⅱ), 소규모(Ⅳ)
const storeKind=c=>c.facility!=='2'?'':['open','sep'].includes(condOf(c,'mixed'))?'mixed':condOf(c,'multi')==='yes'?'multi':condOf(c,'small')==='yes'&&!(needsBase(c).over(50)||noEase(c,needsBase(c).items))?'small':'';
function storeLimit(c,B){const k=storeKind(c),a=[];if(!k)return '';
 if(k!=='small'&&noEase(c,B.items))a.push((isDesig(c,B.items)?'지정과산화물':'알킬알루미늄등')+'은 '+(k==='mixed'?'복합용도 건축물':'다층건물')+'에 저장할 수 없음');
 if(k==='mixed'&&B.N!==null&&B.over(20))a.push('복합용도 건축물에는 지정수량 20배 이하만 저장할 수 있음');
 if(k==='multi'&&B.M.length&&!B.all(isSolidOrHigh))a.push('다층건물에는 제2류(인화성고체 제외)와 인화점 70℃ 이상인 제4류만 저장할 수 있음');
 return a.join('. ')}
// 단층이 아닌 건축물의 옥내탱크에 둘 수 있는 품명(별표 7 Ⅰ제2호)
function itankLimit(c,M){if(!['open','sep'].includes(condOf(c,'multi')))return '';const low=NEEDS_ID([11,12,13,23,53]),bad=M.filter(m=>!low(m)&&!NEEDS_ID([34,35,36,37,38,39])(m)),n=a=>[...new Set(a.map(m=>m.name.length>20?m.group:m.name))].join(', ');
 return [bad.length?'단층이 아닌 건축물에는 둘 수 없는 품명: '+n(bad):'',condOf(c,'up')==='yes'&&M.some(low)?n(M.filter(low))+': 1층 또는 지하층에만 설치 가능':'',M.some(NEEDS_ID([34,35]))&&!bad.length?'제2석유류는 인화점 38℃ 이상만 가능':''].filter(Boolean).join('. ')}
// 옥내저장탱크 용량 한도(별표 7 Ⅰ제1호다목, 제2호차목)
const itankCap=c=>{const a='40배 이하(제4석유류·동식물유류 외 제4류는 2만 L 이하)',b='10배 이하(제4석유류·동식물유류 외 제4류는 5천 L 이하)',m=['open','sep'].includes(condOf(c,'multi')),u=condOf(c,'up');return m&&u==='yes'?'2층 이상의 층이라 '+b:m&&u!=='no'?'1층 이하의 층은 '+a+', 2층 이상의 층은 '+b:a};
const ALKYL_TANK='두께 10mm 이상 강판, 1MPa 이상으로 10분간 수압시험, 용량 1,900L 미만, 불활성기체 봉입 구조, 외면 적색 도장에 백색 문자로 주의사항 표시';
function facilityNeeds(c){
 const x=f(c.facility);if(!x||isTemp(c)||c.permitMode==='temp')return null;
 const id=x.id,B=needsBase(c),{dr,N,M,items,all,some,ge,over,six,hi,vol,volGe}=B,D=lawDate(c),oil=some(isG('제4류')),Y=k=>condOf(c,k)==='yes',V=k=>condOf(c,k),hp=hi&&Y('hp');
 const rows=[],put=(k,v,open=false)=>rows.push({k,v,open});

 // 1. 소화설비 (별표 17 Ⅰ)
 const {lv,by}=fireGrade(c,B);
 const units=N===null?'':upTo1(frac(N.n,N.d*10n)),fifth=N===null?'':upTo1(frac(N.n,N.d*50n));
 const foam=all(NEEDS_ID([13]))?'물분무소화설비':hi?'물분무소화설비 또는 고정식 포소화설비'+(id==='4'?'(고정식 가스·분말도 가능)':''):id==='4'?'고정식 포소화설비 또는 고정식 가스·분말소화설비':'고정식 포소화설비(포가 맞지 않으면 분말소화설비)';
 const fixedOnly='스프링클러 또는 고정식 물분무등소화설비';
 let fire='';
 if(id==='7')fire='자동차용소화기 2개 이상(예: 분말 3.3kg 이상)'+(some(NEEDS_ID([21,22]))?', 마른모래나 팽창질석 추가':'');
 else if(id==='5')fire='능력단위 3 이상인 소형수동식소화기 등 2개 이상';
 else if(lv==='Ⅰ')fire=['3','4','9'].includes(id)?foam+(id!=='9'&&oil?', 소형수동식소화기 등 2개 이상':''):id==='2'?(Y('high')&&!Y('multi')||['open','sep'].includes(V('mixed'))?fixedOnly:'옥외소화전·스프링클러·고정식 물분무등소화설비·이동식 포소화설비(포소화전을 옥외에 설치) 중 선택'):id==='10'?'스프링클러설비(건축물), 소형수동식소화기 등 능력단위 합이 소요단위 이상':Y('smoke')?fixedOnly:'옥내소화전·옥외소화전·스프링클러·물분무등소화설비 중 선택';
 else if(lv==='Ⅱ')fire=['3','4'].includes(id)?'대형수동식소화기와 소형수동식소화기 등 각 1개 이상':'대형수동식소화기, 소형수동식소화기 등 능력단위 합 '+(fifth?fifth+' 이상(위험물 소요단위 '+units+'의 1/5)':'위험물 소요단위의 1/5 이상');
 else if(lv==='Ⅲ')fire='소형수동식소화기 등 능력단위 합이 소요단위 이상'+(units?'(위험물분 '+units+' + 건축물·공작물분)':'');
 else fire='배수를 입력하면 등급과 설비가 표시됩니다';
 if(lv==='Ⅰ'&&['1','2','8','12','13'].includes(id)&&oil&&/소화전/.test(fire))fire+='. 제4류에는 옥내·옥외소화전이 적응하지 않음';
 if(some(M_WATER)||Y('alkali')&&some(M_PEROX))fire+='. 금수성 물질에는 물·포가 적응하지 않음';
 if(hasMetal(c,some))fire+='. 철분·금속분·마그네슘에는 물·포가 적응하지 않음';
 put('소화설비',(lv?'소화난이도 '+lv+(by?'('+by+')':'')+'. ':'')+fire,!lv);

 // 2. 경보설비 (제42조, 별표 17 Ⅱ제1호). 10배 미만은 의무 대상이 아니고, 별표 17의 자동화재탐지설비 기준에 해당하면 설치 검토로 알린다
 const any='자동화재탐지·비상경보·확성장치·비상방송설비 중 1종 이상';
 if(id==='12')put('경보설비','이송기지에 비상벨장치와 확성장치, 가연성 증기가 생기는 펌프실 등에 가연성증기 경보설비');
 else if(id!=='7'){
  const ar=dec(V('floor')),big=n=>ar&&cmp(ar,integer(n))>=0,det=[],ex=all(isSolidOrHigh);
  if(id==='1'||id==='13'){if(big(500))det.push('연면적 500㎡ 이상');if(ge(100)&&!hp&&Y('inside'))det.push('옥내에서 100배 이상 취급');if(id==='13'&&V('mixed')==='open')det.push('다른 용도가 함께 있는 건축물')}
  if(id==='2'){if(ge(100)&&!hp)det.push('100배 이상');if(ar&&(ex||Y('split')?big(500):cmp(ar,integer(150))>0))det.push('연면적 '+(ex||Y('split')?'500㎡ 이상':'150㎡ 초과'));if(Y('high')&&!Y('multi'))det.push('처마높이 6m 이상 단층');if(V('mixed')==='open'&&!ex)det.push('다른 용도가 함께 있는 건축물')}
  if(id==='4'&&['open','sep'].includes(V('multi'))&&lv==='Ⅰ')det.push('단층이 아닌 건축물의 소화난이도 Ⅰ');
  if(id==='10'&&Y('indoor'))det.push('옥내주유취급소');
  if(id==='3'&&some(NEEDS_ID([30,31,32,33]))&&volGe(10000000))put('경보설비','자동화재탐지설비와 자동화재속보설비(1,000만 L 이상, 특수인화물·제1석유류·알코올류). 별표 17의 제외 조건 확인');
  else if(N===null)put('경보설비','배수를 입력하면 표시됩니다',true);
  else if(!ge(10))put('경보설비','의무 대상 아님(지정수량 10배 미만, 위험물관리법 시행규칙 제42조제1항)'+(det.length?'. 다만 별표 17의 기준('+det.join(', ')+')에는 해당하므로, 의무는 아니어도 자동화재탐지설비를 설치할지 검토':''));
  else put('경보설비',det.length?'자동화재탐지설비('+det.join(', ')+')':any+'(10배 이상)');
 }
 // 3. 피난설비 (제43조, 별표 17 Ⅲ)
 if(id==='10'&&(Y('indoor')||Y('upper')))put('피난설비','유도등(비상전원 포함)');
 // 4. 피뢰설비
 if(['1','2','3','13'].includes(id)&&!six&&(N===null||ge(10)))put('피뢰설비',N===null?'배수를 입력하면 표시됩니다':spOff(c,'Ⅷ제7호')?'특례 기준을 모두 갖추면 제외(별표 16)':'피뢰침(주위 상황에 따른 예외 확인)',N===null);
 if(id==='12')put('피뢰설비','배관 부분을 뺀 이송취급소에 설치(주위 상황에 따른 예외 확인)');
 // 5. 공지·안전거리
 const third=' 이상. 제6류만 저장하면 1/3까지 줄임(최소 1.5m)';
 const gid=id==='13'?'1':id,kind=storeKind(c)==='mixed'&&storeLimit(c,B)?'':storeKind(c),sp=spOf(c)&&!/쓸 수 없음/.test(spText(c,N,M)),lim=id==='2'?storeLimit(c,B):id==='4'?itankLimit(c,M):'';
 if(lim)put('설치 제한',lim);
 if(GAP[gid]){
  if(N===null)put('보유공지','배수를 입력하면 너비가 표시됩니다',true);
  else if(sp)put('보유공지','특례 기준을 모두 갖추면 적용하지 않음(별표 16)');
  else if(kind==='mixed')put('보유공지','복합용도 건축물 기준(별표 5 Ⅲ)에는 보유공지가 없음');
  else if(kind==='small'&&!Y('high'))put('보유공지','소규모 특례(별표 5 Ⅳ제1호): '+(over(20)?'2m 이상':over(5)?'1m 이상':'필요 없음(5배 이하)'));
  else if(isDesig(c,items)){const r=upRow(DESIG_GAP,N);put('보유공지','지정과산화물 기준(별표 5 부표 2): 담이나 토제를 설치하면 '+r[1]+'m 이상, 없으면 '+r[2]+'m 이상'+(ge(5)&&cmp(N,integer(5))>0?'':'. 외벽을 두께 30cm 이상 철근콘크리트조 등으로 하고 담이나 토제까지 설치하면 2m 이상'))}
  else{const r=gapRow(gid,N);put('보유공지',!r?'탱크 지름(긴 변)과 높이 중 큰 값 이상(4,000배 초과). 최소 15m, 30m를 넘으면 30m까지':id==='2'?(Y('proof')?r[1]?r[1]+'m 이상(내화구조)':'필요 없음(내화구조, 5배 이하)':V('proof')==='no'?r[2]+'m 이상(내화구조 아님)':r[1]?'내화구조 '+r[1]+'m, 그 밖 '+r[2]+'m 이상':'내화구조가 아니면 '+r[2]+'m 이상')+(over(50)||noEase(c,items)||kind||V('small')==='no'?'':'. 소규모 특례(별표 5 Ⅳ) 별도'):r[1]+'m'+(six&&id==='3'?third:' 이상')+(id==='8'&&(six||all(NEEDS_ID([38])))?'의 1/3까지 줄일 수 있음':''))}
  const free=six||(id==='2'&&all(NEEDS_ID([38,39]))&&N!==null&&!ge(20));
  const wire='가스시설 20m, 7,000V 초과 특고압가공전선 3m(35,000V 초과는 5m) 이상',hx=['1','13'].includes(id)&&B.dr.r?hydroxN(items):null;
  if(sp)put('안전거리','특례 기준을 모두 갖추면 적용하지 않음(별표 16)');
  else if(kind==='mixed'||kind==='small')put('안전거리',kind==='mixed'?'복합용도 건축물 기준(별표 5 Ⅲ)에는 안전거리가 없음':'소규모 특례(별표 5 Ⅳ) 기준을 모두 갖추면 적용하지 않음');
  else if(isDesig(c,items)&&N!==null){const [,a,b,d]=upRow(DESIG_SAFE,N),t=x=>x[0]+'m(담·토제가 없으면 '+x[1]+'m)';put('안전거리','지정과산화물 기준(별표 5 부표 1): 주거 '+t(a)+', 학교·병원·극장 등 '+t(b)+', 지정문화유산 '+t(d)+' 이상. '+wire+(cmp(N,integer(5))>0?'':'. 외벽을 두께 30cm 이상 철근콘크리트조 등으로 하고 담이나 토제까지 설치하면 주거 10m 이상'))}
  else if(hx)put('안전거리','하이드록실아민등 기준(별표 4 Ⅻ제4호): 주거·학교·병원·지정문화유산·가스시설까지 모두 '+hydroxDist(hx)+'m 이상(51.1 × 배수의 세제곱근, '+prettyNumber(fmt(hx,2))+'배). 특고압가공전선 3m(35,000V 초과는 5m) 이상. 외벽에서 2m 이상 떨어진 곳에 담이나 토제 설치');
  else if(!free)put('안전거리','주거 10m, 학교·병원·극장 등 30m, 지정문화유산 50m, 가스시설 20m, 7,000V 초과 특고압가공전선 3m(35,000V 초과는 5m) 이상(담 설치 등 단축·예외 확인)'+(id==='2'&&!over(50)&&N!==null&&kind!=='multi'?'. 벽·기둥·바닥·보·지붕이 내화구조이고 자동폐쇄식 60분 이상 방화문에 창이 없으면 적용하지 않음'+(over(20)?'(바닥면적 150㎡ 이하만)':''):''));
 }
 if(id==='6')put('공지·간격','옥외 1m 이상, 전용실 안은 벽과 0.5m 이상');
 if(id==='10')put('주유공지',gasOff(c,'Ⅰ제1호')?GAS_RULE[V('gasType')]:'너비 15m, 길이 6m 이상 콘크리트 등 포장. 고정급유설비가 있으면 급유공지도 확보');
 // 6. 시설별 필수 설비
 const vent=oil||!M.length?'통기관(압력탱크는 안전장치), ':'';
 if(['1','13'].includes(id))put('시설설비','채광·조명·환기설비, 증기·미분이 찰 우려가 있으면 배출설비, 액체는 스며들지 않는 바닥과 집유설비, 방화문');
 if(id==='2')put('시설설비','채광·조명·환기설비'+(some(M_VAPOR)?', 증기를 지붕 위로 빼는 배출설비':'')+(waterFloor(c,some)?', 물이 스며들지 않는 바닥':'')+', 액체는 스며들지 않는 바닥과 집유설비, 방화문');
 if(id==='3'){
  if(oil||Y('infl')&&some(isG('제3류','제5류')))put('방유제','가장 큰 탱크 용량의 110% 이상'+(vol!==null&&!some(m=>m.units==='kg')?'(입력 용량 기준 '+prettyNumber(fmt(frac(vol.n*11n,vol.d*10n),0))+' L)':'')+', 높이 0.5~3m'+(volGe(10000000)?', 1,000만 L 이상 탱크마다 간막이 둑':'')+(some(NEEDS_ID([30]))?'. 이황화탄소는 제외':''));
  else if(six||V('infl')==='no'&&!solidOnly(c,B))put('방유제','가장 큰 탱크 용량의 100% 이상(인화성이 없는 액체)'+(vol!==null&&!some(m=>m.units==='kg')?', 입력 용량 기준 '+prettyNumber(fmt(vol,0))+' L':'')+', 높이 0.5~3m'+(volGe(10000000)?', 1,000만 L 이상 탱크마다 간막이 둑':''));
  put('탱크설비',vent+(solidOnly(c,B)?'':'자동계량장치, ')+'주입구·밸브·배수관 기준');
 }
 if(id==='4')put('탱크설비','탱크전용실, '+vent+'자동계량장치, 유출방지 문턱과 집유설비. 용량은 '+itankCap(c));
 if(id==='5')put('탱크설비','누설검사관 4개소 이상(이중벽탱크는 누설감지설비), '+vent+'과충전방지장치, 자동계량장치, 탱크전용실 또는 법정 매설구조');
 if(id==='6')put('탱크설비',vent+'600L 이하, 3기 이하, 같은 품질의 위험물은 1기만');
 if(id==='7')put('차량설비','4,000L 이하마다 칸막이, 칸마다 안전장치·방파판, 방호틀·측면틀, 배출밸브 폐쇄장치'+(some(NEEDS_ID([30,31,32,34,35]))?', 접지도선':M.length?'':', 특수인화물·제1·2석유류는 접지도선')+(some(NEEDS_ID([21,22]))?'. 알킬알루미늄등은 '+ALKYL_TANK:''));
 if(id==='8'){const e=[];if(some(M_ANNEX11))e.push('살수설비 등');if(some(NEEDS_ID([31,32,33])))e.push('배수구와 집유설비'+(some(NEEDS_ID([31]))?'(유분리장치 포함)':''));if(some(NEEDS_ID([51,52])))e.push('햇빛을 가리는 천막 등');put('시설설비',['경계표시(울타리 기능)',...e].join(', '))}
 if(id==='9')put('시설설비','지하수위 관측공, 계량구와 자동계량장치, 침출수 배수시설과 유분리장치');
 if(id==='10')put('시설설비','고정주유설비, 배수구·'+(['air','rail'].includes(V('gasType'))?'':'집유설비·')+'유분리장치'+(gasOff(c,'Ⅶ')?'':', 높이 2m 이상 담 또는 벽(출입 쪽 제외)')+(gasOff(c,'Ⅲ')?'':'. 전용탱크는 '+(V('gasType')==='highway'?'6만':'5만')+' L 이하'));
 if(id==='11')put('시설설비','건축물 1층, 내화구조 격벽, 방화문. 배합실은 6~15㎡에 집유설비·증기 배출설비'+(over(40)?'. 40배를 넘으면 판매취급소로 둘 수 없음':''));
 if(id==='12')put('배관설비','운전상태 감시장치, 안전제어·압력안전장치, 누설검지장치, 긴급차단밸브, 지진감지장치, 비상전원');
 // 7. 표지
 const signs=[],t3=V('third'),fireOn=some(isG('제4류','제5류'))||some(NEEDS_ID([18,19,20,21,22,23]))||some(M_THIRD)&&['p','b'].includes(t3),waterOn=some(NEEDS_ID([19,20,21,22]))||some(NEEDS_ID([24,25,26,27,28]))&&t3!=='p'||some(M_THIRD)&&['w','b'].includes(t3)||Y('alkali')&&some(M_PEROX);
 if(fireOn)signs.push('화기엄금');if(some(m=>m.group==='제2류'&&m.id!=='18'))signs.push('화기주의');if(waterOn)signs.push('물기엄금');
 // 성질을 고르지 않은 제3류는 단정하지 않는다
 if(some(M_THIRD)&&!t3){if(!fireOn)signs.push('자연발화성이면 화기엄금');if(!waterOn)signs.push('금수성이면 물기엄금')}
 put('표지',id==='7'?'위험성 표지, 상치장소 표시, 금연구역 표지':gasOff(c,'Ⅱ')?'금연구역 표지':'시설 표지, 방화 게시판'+(signs.length?'('+signs.join('·')+')':'')+(id==='10'&&!gasOff(c,'Ⅱ')?', 주유중엔진정지':'')+', 금연구역 표지');
 // 고인화점위험물 특례: 그 별표의 기준을 모두 갖추면 일반 기준 대신 쓸 수 있다.
 if(hp&&N!==null&&!sp&&!(id==='2'&&kind==='mixed')){const low=!over(20),g=id==='2'&&kind==='small'?['별표 5 Ⅶ',Y('high')?'안전거리 제외':'안전거리·보유공지·피뢰침 제외']:id==='2'&&Y('high')&&kind!=='multi'?low?['별표 5 Ⅴ제2호','안전거리 제외']:null:['1','13'].includes(id)?['별표 4 Ⅺ','보유공지 3m 이상, 피뢰침 제외']:id==='3'?['별표 6 Ⅹ','보유공지 '+(over(4000)?'탱크 지름과 높이 중 큰 값의 3분의 1 이상(최소 5m)':over(2000)?'5m 이상':'3m 이상')+', 방유제 용량 100% 이상, 피뢰침 제외']:id==='8'?['별표 11 Ⅱ','보유공지 '+(over(200)?10:over(50)?6:3)+'m 이상']:id==='2'&&!Y('high')?['별표 5 '+(Y('multi')?'Ⅵ':'Ⅴ'),(over(20)?'':'안전거리 제외, ')+'보유공지 '+(over(200)?'내화구조 3m, 그 밖 5m':over(50)?'내화구조 2m, 그 밖 3m':over(20)?'내화구조 1m, 그 밖 1.5m':'내화구조면 없음, 그 밖 0.5m')+' 이상, 피뢰침 제외']:null;if(g)put('고인화점 특례','위험물관리법 시행규칙 '+g[0]+'의 기준을 모두 갖추면 '+g[1])}
 if(id==='13'&&Y('sp16'))put('특례',spText(c,N,M)||'적용할 특례를 고르면 구조 기준이 표시됩니다. 공지와 구조는 별표 16의 해당 특례 기준을 따름');
 const changed=['별표 17','별표 '+x.annex].flatMap(p=>changesOf('R',p)).filter(z=>z.ef<=D&&z.kind!=='wording');
 return {facility:x.name,annex:x.annex,ratio:N,volume:vol,level:lv,rows,changed};
}
// 설치할 설비 말고 함께 볼 위치·구조 기준(규칙 별표 4~16 요약). test_guide.py가 숫자를 원문과 대조한다.
const BUILD_1=[['건축물','지하층 금지, 벽·기둥·바닥·보·지붕 불연재료(연소 우려 외벽은 내화구조), 30분 이상 방화문, 망입유리'],['취급탱크','용량이 지정수량의 5분의 1 이상이면 옥외는 방유제(1기 용량의 50% 이상, 2기 이상은 최대 탱크의 50%에 나머지 합계의 10%를 더한 양 이상), 옥내는 전량을 수용하는 방유턱. 지하는 용량과 관계없이 지하탱크 기준'],['배관','강관 등 금속성, 내압시험(액체 1.5배, 기체 1.1배 이상), 부식방지, 지하 접합부 점검구'],['안전장치','온도측정장치, 압력계와 안전장치, 정전기 제거설비, 누출·비산 방지 구조']];
const NEEDS_BUILD={'1':BUILD_1,'13':BUILD_1,
'2':[['창고 규모','독립된 단층 전용 창고, 처마높이 6m 미만, 바닥면적 1,000㎡ 또는 2,000㎡ 이하(품명별)'],['창고 구조','벽·기둥·바닥 내화구조, 보·서까래 불연재료, 지붕은 가벼운 불연재료에 천장 금지, 망입유리'],['수납장','불연재료로 견고한 기초에 고정, 용기 낙하 방지'],['별도 기준','다층, 복합용도, 소규모, 고인화점, 지정과산화물 등은 특례 기준 확인']],
'3':[['탱크 본체','두께 3.2mm 이상 강철판 등, 충수시험(압력탱크는 수압시험), 외면·밑판 부식방지, 지진·풍압에 견디게 고정'],['기초·지반','50만 L 이상 준특정, 100만 L 이상 특정옥외저장탱크 기준'],['펌프·배관','펌프설비 공지 3m 이상, 탱크와는 보유공지의 3분의 1 이상, 배관은 지진 등에 탱크 결합부가 손상되지 않게']],
'4':[['배치','탱크와 벽, 탱크 상호 간 0.5m 이상'],['전용실','벽·기둥·바닥 내화구조, 보·지붕 불연재료, 천장 금지, 30분 이상 방화문, 채광·조명·환기·배출설비. 단층 외 건축물은 별도 기준'],['탱크 본체','충수시험 또는 수압시험, 외면 녹 방지, 주입구·펌프·배관은 별표 6 준용']],
'5':[['매설 위치','전용실은 벽·피트·대지경계선 등에서 0.1m 이상, 탱크 윗부분은 지면에서 0.6m 이상 아래, 탱크 상호 간 1m 이상(합계 100배 이하 0.5m)'],['탱크 본체','용량별 강판 두께 3.20mm 이상, 수압시험 70kPa로 10분간, 외면 부식방지'],['배관·주입구','배관은 탱크 윗부분에 설치, 주입구는 옥외, 맨홀은 지면까지 올라오지 않게']],
'6':[['탱크 본체','두께 3.2mm 이상 강판, 70kPa로 10분간 수압시험, 외면 녹 방지, 움직이거나 넘어지지 않게 고정']],
'7':[['탱크 본체','두께 3.2mm 이상 강철판 등, 70kPa로 10분간 수압시험, 외면 부식방지(알킬알루미늄등은 두께 10mm 이상, 1MPa 이상)'],['상치장소','옥외는 화기 취급장소·인근 건축물에서 5m 이상(1층 건축물 3m), 옥내는 내화·불연 건축물의 1층'],['주입설비','불꽃이 나지 않는 결합금속구, 길이 50m 이내, 분당 200L 이하'],['차량 고정','컨테이너식은 하중의 4배에 견디는 체결금속구']],
'8':[['장소·품명','위험물관리법 시행령 별표 2의 허용 품명만, 습기 없고 배수가 잘되는 곳'],['선반','불연재료로 고정, 높이 6m 이하, 용기 낙하 방지'],['덩어리 황','경계표시 하나의 안쪽 100㎡ 이하, 합계 1,000㎡ 이하, 높이 1.5m 이하, 배수구와 분리장치']],
'9':[['암반','투수계수 1초당 10만분의 1m 이하 천연암반, 지하수면 아래, 내벽 낙반 방지'],['수리조건','유입 지하수는 충전량보다 적게, 지하수압은 최대운영압보다 크게, 필요 시 수벽공'],['펌프·배관','펌프는 전용공동에 설치, 압력계·안전장치·정전기 제거·배관·주입구는 별표 4·별표 6 준용']],
'10':[['고정주유설비','도로경계선 4m, 부지경계선·담·벽 2m 이상, 주유관 5m 이내'],['건축물','허용 용도만, 직원 외 출입 부분 1,000㎡ 이하, 내화구조 또는 불연재료(직원 외 출입 부분이 500㎡를 넘으면 벽은 내화구조), 30분 이상 방화문 또는 불연재료 문'],['캐노피·펌프실','캐노피 안 배관은 점검구, 펌프실은 집유·환기·배출설비'],['별도 기준','옥내, 셀프, 고속국도, 자가용, 선박, 항공기, 철도, 수소충전 특례 확인']],
'11':[['건축물','보·천장 불연재료, 상층 바닥 내화구조, 망입유리. 제2종은 벽·기둥·바닥·보도 내화구조']],
'12':[['설치장소','터널 안, 고속국도 차도·갓길, 수원, 붕괴 위험 급경사지 금지(예외 있음)'],['배관','강관 등, 외경별 두께 4.5mm 이상, 부식방지, 용접부 비파괴시험, 1.25배 이상으로 4시간 이상 내압시험'],['매설','건축물과 1.5m 이상, 깊이 산·들 0.9m, 그 밖 1.2m 이상. 도로·철도·하천은 별도 기준']]};
function needsBlock(c){
 const n=facilityNeeds(c);if(!n)return '';
 const alt=needsAlt(c,n);
 const cond=[n.facility,n.ratio===null?'배수 미입력':prettyNumber(fmt(n.ratio,2))+'배',n.volume===null?'':'탱크 '+prettyNumber(fmt(n.volume,0))+' L'].filter(Boolean).join(' · ');
 return '<section class="needs" aria-label="이 조건의 설치·구조 기준"><h4>이 조건의 설치·구조 기준</h4><p class="needs-cond">'+esc(cond)+'</p>'+
 (n.changed.length?note('개정된 '+n.changed.map(z=>z.part+'('+kday(z.ef)+' 시행)').join(', ')+'이 있습니다. 아래는 개정 전 기준이니 원문을 먼저 확인하세요.','bad'):'')+
 '<dl>'+n.rows.filter(r=>!r.open).map(r=>'<div><dt>'+esc(r.k)+'</dt><dd>'+richBody(r.v)+(alt.by[r.k]?unkBox(alt.by[r.k]):'')+'</dd></div>').join('')+alt.extra.map(k=>'<div><dt>'+esc(k)+'</dt><dd>'+unkBox(alt.by[k])+'</dd></div>').join('')+'</dl>'+
 missText(condMiss(c))+
 '<details class="needs-build"><summary>함께 볼 위치·구조 기준</summary><dl>'+NEEDS_BUILD[c.facility].map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl></details>'+
 '<p class="needs-foot">주요 기준만 요약했습니다. 전기설비 장소는 100㎡마다 소형수동식소화기 1개 이상을 더합니다. 세부 기준과 특례는 위험물관리법 시행규칙 별표 '+n.annex+'·별표 17 원문으로 확정하세요.</p></section>';
}

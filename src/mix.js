/* 함께 보관하는 위험물의 이격거리: 규칙 별표 18 Ⅲ 제2·3·5호, 옥외저장소 품명은 영 별표 2 제7호, 탱크 사이 간격은 별표 6·7·8.
   유별이 다르면 함께 저장할 수 없고, 옥내·옥외저장소에서 정해진 6가지 조합만 유별로 모아 1m 이상 떼어 저장할 수 있다. */
const MIX_NAME={10:'그 밖의 제1류·함유물',17:'그 밖의 제2류·함유물',24:'알칼리금속·알칼리토금속',25:'유기금속화합물',29:'그 밖의 제3류·함유물',49:'그 밖의 제5류',50:'제5류 함유물',54:'그 밖의 제6류',55:'제6류 함유물'};
const mixName=m=>MIX_NAME[m.id]||m.name;
// 품명만으로 정해지지 않는 성상. 판정에 필요한 조합일 때만 묻는다.
const MIX_ASK={
 peroxide:['알칼리금속의 과산화물(함유 포함)인가요?',[['yes','예'],['no','아니요']]],
 third:['어떤 위험물을 함유했나요?',[['p','황린 함유'],['al','알킬알루미늄·알킬리튬 함유'],['n','둘 다 아님']]],
 organic5:['유기과산화물을 함유했나요?',[['yes','예'],['no','아니요']]],
 fourth:['특정 물질을 함유했나요?',[['n','해당 없음'],['al','알킬알루미늄·알킬리튬 함유'],['o','유기과산화물 (함유 포함)']]]
};
function mixAskKey(x,all){
 const g=n=>all.some(y=>y.g===n);
 if([4,10].includes(x.no)&&g(5))return 'peroxide';
 if(x.no===29&&(g(1)||g(4)||all.some(y=>y.no===23||y.g===3&&y.no!==29)))return 'third';
 if(x.no===50&&g(4))return 'organic5';
 if(x.g===4&&(all.some(y=>[21,22].includes(y.no)||y.no===29&&y.k==='al')||all.some(y=>y.no===40||y.no===50&&y.k==='yes')))return 'fourth';
 return '';
}
function mixItems(c){
 const list=(c.materials||[]).map((r,i)=>({i,r,m:material(r.mid)})).filter(x=>x.m).map(x=>({...x,no:Number(x.m.id),g:Number(x.m.group.match(/\d/)[0]),k:x.r.mix||'',name:mixName(x.m)}));
 const r=ratio({...c,samePlace:'yes'});
 for(const x of list){x.ask=mixAskKey(x,list);if(x.ask==='fourth'&&!x.k)x.k='n';const one=ratio({...c,samePlace:'yes',materials:[x.r]});x.v=one.ok?one.total:null}
 return {list,total:r.ok?r.total:null};
}
const isPhos=x=>x.no===23||x.no===29&&x.k==='p',isAlkyl=x=>[21,22].includes(x.no)||x.no===29&&x.k==='al',isWaterBan=x=>x.g===3&&!isPhos(x);
// 두 품목의 관계: same(간격 기준 없음) · gap(1m 이상) · no(함께 저장 금지) · ask(성상 확인 뒤 결정)
function mixPair(a,b,fac){
 if(a.g>b.g)[a,b]=[b,a];
 if(a.g===b.g){
  if(a.g!==3||a.no===b.no&&a.no!==29)return {s:'same'};
  if([a,b].some(x=>x.no===29&&!x.k))return {s:'ask'};
  return isPhos(a)&&isWaterBan(b)||isPhos(b)&&isWaterBan(a)?{s:'no',why:'황린처럼 물속에 저장하는 물품과 금수성물질은 같은 저장소에 저장 금지',n:'제3호'}:{s:'same'};
 }
 if(!['2','8'].includes(fac))return {s:'no',why:'탱크저장소는 유별이 다른 위험물의 함께 저장 예외가 없음',n:'제2호'};
 const gap=(n,why)=>({s:'gap',n:'제2호'+n+'목',why}),k=a.g+'-'+b.g,no={s:'no',why:'함께 저장할 수 있는 6가지 조합에 해당하지 않음',n:'제2호'};
 if(k==='1-5'){if([4,10].includes(a.no)&&!a.k)return {s:'ask'};return a.k==='yes'&&[4,10].includes(a.no)?{s:'no',why:'알칼리금속의 과산화물은 제5류와 함께 저장 금지',n:'제2호가목'}:gap('가','제1류(알칼리금속의 과산화물 제외) + 제5류')}
 if(k==='1-6')return gap('나','제1류 + 제6류');
 if(k==='1-3'){if(b.no===29&&!b.k)return {s:'ask'};return isPhos(b)?gap('다','제1류 + 황린'):{s:'no',why:'제3류는 황린만 제1류와 함께 저장 가능',n:'제2호다목'}}
 if(k==='2-4')return a.no===18?gap('라','인화성고체 + 제4류'):{s:'no',why:'제2류는 인화성고체만 제4류와 함께 저장 가능',n:'제2호라목'};
 if(k==='3-4'){if(a.no===29&&!a.k)return {s:'ask'};return isAlkyl(a)&&b.k==='al'?gap('마','알킬알루미늄등 + 이를 함유한 제4류'):{s:'no',why:isAlkyl(a)?'알킬알루미늄·알킬리튬을 함유한 제4류만 함께 저장 가능':'제3류는 알킬알루미늄등만 제4류와 함께 저장 가능',n:'제2호마목'}}
 if(k==='4-5'){if(b.no===50&&!b.k)return {s:'ask'};const o=b.no===40||b.no===50&&b.k==='yes';return o&&a.k==='o'?gap('바','제4류·제5류 유기과산화물끼리'):{s:'no',why:'제4류와 제5류는 둘 다 유기과산화물(함유 포함)일 때만 함께 저장 가능',n:'제2호바목'}}
 return no;
}
// 함께 둘 수 없는 품목이 갈라지도록 가장 적은 수의 장소로 나눈다. 성상이 같은 품목은 한 묶음으로 본다.
function mixRooms(list,fac,rel=(a,b)=>mixPair(a,b,fac).s,sig=x=>x.no+'|'+x.k){
 const keys=[...new Set(list.map(sig))],rep=keys.map(k=>list.find(x=>sig(x)===k)),n=rep.length,bad=(i,j)=>rel(rep[i],rep[j])==='no';
 // 관계가 똑같은 품목은 같은 곳에 둔다.
 const row=i=>rep.map((_,j)=>i===j?'':bad(i,j)?1:0),cls=[];
 for(let i=0;i<n;i++){const t=cls.find(a=>rep[a[0]].g===rep[i].g&&!bad(a[0],i)&&row(a[0]).every((v,j)=>j===i||j===a[0]||v===row(i)[j]));t?t.push(i):cls.push([i])}
 const color=[],clash=(a,b)=>bad(a[0],b[0]),fit=(p,max)=>{if(p===cls.length)return true;const used=Math.max(-1,...color.slice(0,p));for(let q=0;q<=Math.min(used+1,max-1);q++)if(!cls.slice(0,p).some((x,j)=>color[j]===q&&clash(x,cls[p]))){color[p]=q;if(fit(p+1,max))return true}return false};
 let k=1;while(!fit(0,k)&&k<cls.length)k++;
 return Array.from({length:k},(_,q)=>{const ks=cls.filter((_,p)=>color[p]===q).flat().map(i=>keys[i]);return list.filter(x=>ks.includes(sig(x)))});
}
const mixGroups=l=>[...new Set(l.map(x=>x.g))].sort().map(g=>'제'+g+'류('+[...new Set(l.filter(x=>x.g===g).map(x=>x.name))].join(', ')+')').join(' + ');
const HANDLE={1:'가연물과의 접촉·혼합 금지',2:'산화제와의 접촉·혼합 금지',3:'자연발화성물질은 공기, 금수성물질은 물과의 접촉 금지',4:'불티·불꽃·고온체 접근 금지',5:'불티·불꽃·고온체 접근, 과열·충격·마찰 금지',6:'가연물과의 접촉·혼합 금지'};
// 옥외탱크 1기의 인접 방향 공지(별표 6 Ⅱ 제1~4호)
function tankGap(x){
 if(!x.v||cmp(x.v,integer(4000))>0)return null;
 const w=GAP['3'].find(([n])=>cmp(x.v,integer(n))<=0)[1];
 return x.g===6?Math.max(1.5,Math.max(1.5,w/3)/3):Math.max(3,w/3);
}
function mixResult(c){
 const {list,total}=mixItems(c),fac=c.facility,F=f(fac);if(!list.length||c.samePlace==='no')return null;
 const temp=isTemp(c)||c.permitMode==='temp',diff=new Set(list.map(x=>x.g)).size>1,out={list,fac,F,diff,rows:[],rooms:[],extra:[],ref:'R:별표 18 Ⅲ제2호',head:'',sub:'',tone:''};
 if(!F){if(list.length<2)return null;return {...out,head:'시설 유형을 선택하세요',sub:'이격거리는 저장하는 시설에 따라 달라집니다.'}}
 if(temp)out.ref+=era(c)==='개정'?';N:제10조제6항':';O:제11조제6항';
 if(['1','10','11','12','13'].includes(fac)){
  if(!diff)return null;
  return {...out,handle:true,ref:'R:별표 18 Ⅱ',head:'1m 기준 적용 대상 아님',sub:F.name+'는 저장소가 아니어서 유별이 다른 위험물 사이의 1m 기준이 적용되지 않습니다. 대신 유별로 아래를 지켜야 합니다.',extra:[...new Set(list.map(x=>x.g))].sort().map(g=>['제'+g+'류',HANDLE[g]])};
 }
 // 유별(성상) 조합별로 한 줄
 const M=new Map();
 list.forEach((a,i)=>list.slice(i+1).forEach(b=>{const p=mixPair(a,b,fac),[x,y]=a.g<=b.g?[a,b]:[b,a];if(p.s==='same')return;const k=[x.g,y.g,p.s,p.n,p.why].join('|');if(!M.has(k))M.set(k,{...p,a:new Set(),b:new Set(),ga:x.g,gb:y.g});M.get(k).a.add(x.name);M.get(k).b.add(y.name)}));
 out.rows=[...M.values()].map(p=>({...p,a:'제'+p.ga+'류 '+[...p.a].join(', '),b:'제'+p.gb+'류 '+[...p.b].join(', ')}));
 const ask=out.rows.some(p=>p.s==='ask'),no=out.rows.some(p=>p.s==='no'),gap=out.rows.some(p=>p.s==='gap');
 if(!ask)out.rooms=mixRooms(list,fac);
 const split=fac==='2'?'다른 저장소 또는 내화구조 격벽으로 완전히 구획된 실':fac==='4'?'다른 저장소 또는 내화구조 격벽으로 완전히 구획된 탱크전용실':'다른 저장소';
 if(ask)Object.assign(out,{head:'성상을 선택하세요',sub:'아래 질문에 답하면 함께 저장할 수 있는지 정해집니다.',tone:'warn'});
 else if(no)Object.assign(out,{head:out.rooms.length+'곳으로 나눠 저장',sub:'함께 저장할 수 없는 조합이 있습니다. '+split+'로 나눕니다.',tone:'bad'});
 else if(gap)Object.assign(out,{head:'1m 이상 떼어 함께 저장 가능',sub:'위험물을 유별로 모아 정리하고, 유별이 다른 위험물 사이에 1m 이상 간격을 둡니다.',tone:'good'});
 else if(list.length>1)Object.assign(out,{head:'함께 저장 가능',sub:'같은 유별이어서 1m 간격 기준이 적용되지 않습니다.',tone:'good'});
 if(fac==='2')for(const x of list)if([3,5].includes(x.g)&&x.v&&cmp(x.v,integer(10))>0){
  const n=(x.v.n+x.v.d*10n-1n)/(x.v.d*10n);
  out.extra.push([x.name+' '+prettyNumber(fmt(x.v,2))+'배','지정수량 10배 이하씩 '+n+'구역 이상으로 나누고 구역 사이 0.3m 이상. 자연발화하거나 재해가 크게 번질 우려가 있는 품목에 적용(기계로 하역하는 용기 제외)']);
 }
 if(fac==='8'){
  const bad=list.filter(x=>!(x.no===13||x.no===18||x.g===4&&x.no!==30||x.g===6)),zero=list.filter(x=>[18,31,32].includes(x.no));
  if(bad.length)out.extra.push(['옥외저장 제한 품목',bad.map(x=>x.name).join(', ')+': 국제해상위험물규칙(IMDG Code)에 적합한 용기에 수납한 경우만 옥외저장 가능']);
  if(zero.length)out.extra.push(['인화점 조건',zero.map(x=>x.name).join(', ')+': 인화점 0℃ 이상만 옥외저장 가능']);
  if(bad.length||zero.length)out.ref+=';E:별표 2';
 }
 // 탱크 사이 간격은 같은 장소에 함께 두는 품목끼리만 따진다.
 for(const l of out.rooms.filter(l=>l.length>1)){
  const at=out.rooms.length>1?(out.rooms.indexOf(l)+1)+'번 장소 ':'',sum=l.every(x=>x.v)?l.reduce((a,x)=>add(a,x.v),integer(0)):null;
  if(fac==='4')out.extra.push([at+'탱크 사이','탱크끼리, 탱크와 전용실 벽 사이 0.5m 이상(점검·보수에 지장이 없으면 예외)']);
  if(fac==='5')out.extra.push([at+'탱크 사이',(sum===null?'1m 이상. 용량 합계가 지정수량 100배 이하면 0.5m 이상':cmp(sum,integer(100))<=0?'0.5m 이상(용량 합계 100배 이하)':'1m 이상(용량 합계 100배 초과)')+'. 사이에 전용실 벽이나 두께 20cm 이상 콘크리트 구조물이 있으면 제외']);
  if(fac==='6')out.extra.push([at+'탱크 수','한 저장소에 3기 이하, 같은 품질의 위험물은 1기만']);
  if(fac==='3')for(const x of l){const w=tankGap(x);out.extra.push([x.name+' 탱크',w!==null?'옆 탱크 방향 공지 '+prettyNumber(String(Math.ceil(w*100-1e-9)/100))+'m 이상('+(x.g===6?'같은 구내':'같은 방유제 안')+', 품목마다 탱크 1기로 본 값)':!x.v?'수량을 넣으면 옆 탱크 방향 공지가 계산됩니다.':x.g===6?'지정수량 4,000배 초과: 탱크 지름·높이로 정한 공지의 3분의 1, 옆 탱크 방향은 다시 3분의 1 이상(1.5m 이상)':'지정수량 4,000배 초과: 옆 탱크 방향도 줄이지 않고 탱크 지름·높이로 정한 공지 확보'])}
  const a={3:'6',4:'7',5:'8',6:'9'}[fac];if(a&&!out.ref.includes('R:별표 '+a))out.ref+=';R:별표 '+a;
 }
 if(!temp&&total&&cmp(total,integer(1))<0)out.extra.push(['합산 '+prettyNumber(fmt(total,2))+'배','지정수량 미만은 저장소에 해당하지 않아 경기도 조례의 저장 기준을 따름. 위 내용은 참고용']);
 return out.head||out.extra.length?out:null;
}
const MIX_TAG={gap:['1m 이상','good'],no:['함께 저장 금지','bad'],ask:['성상 선택','warn']};
function mixHTML(c){
 const R=mixResult(c);if(!R)return c.samePlace==='no'&&new Set(mixItems(c).list.map(x=>x.g)).size>1?note('다른 장소에 따로 보관하면 혼재·이격거리를 판정하지 않습니다. 한 저장소에 함께 둔다면 같은 장소에 보관을 선택하세요.'):'';
 const asks=!R.F||R.handle?[]:R.list.filter(x=>x.ask&&(['2','8'].includes(R.fac)||x.ask==='third'&&R.list.some(y=>y.g===3&&y.no!==29)));
 return '<section class="needs mix" aria-label="보관할 때 혼재 여부와 이격거리"><h4>보관할 때 혼재 여부와 이격거리</h4>'+(R.F?'<p class="needs-cond">'+esc(R.F.name)+'</p>':'')+
 (R.head?'<p class="mix-head '+R.tone+'">'+esc(R.head)+'</p><p class="mix-sub">'+esc(R.sub)+'</p>':'')+
 (hintStale(R.ref,lawDate(c))?note('개정된 조문이 있어 원문을 먼저 확인하세요. 아래는 개정 전 기준입니다.','bad'):'')+
 asks.map(x=>{const [q,o]=MIX_ASK[x.ask];return '<label class="field mix-ask">'+esc(x.name+': '+q)+'<select data-mix="'+x.i+'">'+(x.ask==='fourth'?'':'<option value="">선택하세요</option>')+o.map(([v,t])=>'<option value="'+v+'" '+(x.k===v?'selected':'')+'>'+esc(t)+'</option>').join('')+'</select></label>'}).join('')+
 (R.rooms.length>1?'<ol class="mix-rooms">'+R.rooms.map((l,i)=>'<li><b>'+(i+1)+'번 장소</b><span>'+esc(mixGroups(l))+(new Set(l.map(x=>x.g)).size>1?' <em>유별 사이 1m 이상</em>':'')+'</span></li>').join('')+'</ol>':'')+
 (R.rows.length?'<details class="mix-pairs"'+(R.rows.length<=4?' open':'')+'><summary>조합별 판정 '+R.rows.length+'건</summary><ul class="mix-rows">'+R.rows.map(p=>'<li><div><span>'+esc(p.a)+'</span><i>↔</i><span>'+esc(p.b)+'</span></div>'+badge(...MIX_TAG[p.s])+(p.why?'<p>'+esc(p.why)+' (별표 18 Ⅲ '+p.n+')</p>':'')+'</li>').join('')+'</ul></details>':'')+
 (R.extra.length?'<dl>'+R.extra.map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl>':'')+'<div class="refs">'+refs(R.ref)+'</div></section>';
}
// ----- 차량 운반 혼재: 규칙 별표 19 부표 2. 지정수량 10분의 1 이하인 위험물에는 적용하지 않는다. -----
const MOVE_OK=['1-6','2-4','2-5','3-4','4-5'];
const moveOk=(a,b)=>a===b||MOVE_OK.includes(Math.min(a,b)+'-'+Math.max(a,b));
function moveResult(c){
 const {list}=mixItems(c),small=x=>!!x.v&&x.v.n>0n&&cmp(x.v,frac(1n,10n))<=0,on=list.filter(x=>!small(x)),off=list.filter(small);
 const gs=[...new Set(on.map(x=>x.g))].sort(),pairs=[];gs.forEach((a,i)=>gs.slice(i+1).forEach(b=>pairs.push({a,b,ok:moveOk(a,b)})));
 const cars=on.length?mixRooms(on,'',(a,b)=>moveOk(a.g,b.g)?'ok':'no',x=>String(x.g)):[];
 return {list,on,off,pairs,cars,head:list.length<2?'':cars.length>1?'차량 '+cars.length+'대로 나눠 운반':'함께 실을 수 있음',tone:cars.length>1?'bad':'good'};
}
// 1~6류 기준표. cell(a,b) → [모양, 기호, 읽는 말]
function mixTable(has,cell){
 const N=[1,2,3,4,5,6];
 return '<table class="mix-table"><thead><tr><td aria-hidden="true"></td>'+N.map(g=>'<th scope="col" class="'+(has(g)?'on':'')+'">'+g+'류</th>').join('')+'</tr></thead><tbody>'+N.map(a=>'<tr><th scope="row" class="'+(has(a)?'on':'')+'">'+a+'류</th>'+N.map(b=>{const [k,t,say]=a===b?['self','·','같은 유별']:cell(a,b);return '<td class="'+k+(a!==b&&has(a)&&has(b)?' on':'')+'"><span aria-label="'+say+'">'+t+'</span></td>'}).join('')+'</tr>').join('')+'</tbody></table>';
}
// 보관 기준표(별표 18 Ⅲ 제2·3호): 옥내·옥외저장소만 예외 조합이 있고 탱크저장소는 모두 금지.
const KEEP_IF={'1-3':'제3류가 황린(함유 포함)일 때','1-5':'제1류가 알칼리금속의 과산화물(함유 포함)이 아닐 때','2-4':'제2류가 인화성고체일 때','3-4':'제3류가 알킬알루미늄등이고, 제4류가 알킬알루미늄·알킬리튬을 함유한 것일 때','4-5':'둘 다 유기과산화물(함유 포함)일 때'};
function keepTable(c){
 const {list}=mixItems(c),has=g=>list.some(x=>x.g===g),tank=['3','4','5','6','7','9'].includes(c.facility),key=(a,b)=>Math.min(a,b)+'-'+Math.max(a,b);
 const cell=(a,b)=>!tank&&key(a,b)==='1-6'?['ok','○','1m 이상 떼어 함께 저장 가능']:!tank&&KEEP_IF[key(a,b)]?['if','△','조건에 맞으면 1m 이상 떼어 함께 저장 가능']:['no','×','함께 저장 금지'];
 return '<section class="needs mix" aria-label="유별 보관 기준표"><h5 class="mix-tt">유별 보관 기준표 ('+(tank?'탱크저장소':'옥내·옥외저장소')+')</h5>'+mixTable(has,cell)+
 '<p class="mix-key">'+(tank?'× 함께 저장 금지. 탱크저장소는 유별이 다르면 예외가 없습니다.':'○ 1m 이상 떼어 함께 저장 가능 · △ 아래 조건에 맞으면 1m 이상 떼어 가능 · × 함께 저장 금지')+'</p>'+
 (tank?'':'<dl>'+Object.entries(KEEP_IF).map(([k,v])=>'<div'+(k.split('-').every(g=>has(Number(g)))?' class="on"':'')+'><dt>△ '+k.replace('-','류 + ')+'류</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl>')+
 '<dl><div><dt>같은 제3류</dt><dd>황린과 금수성물질은 함께 저장 금지</dd></div></dl><div class="refs">'+refs('R:별표 18 Ⅲ제3호')+'</div></section>';
}
function moveHTML(c){
 const R=moveResult(c),has=g=>R.on.some(x=>x.g===g),names=g=>'제'+g+'류 '+[...new Set(R.on.filter(x=>x.g===g).map(x=>x.name))].join(', ');
 return '<section class="needs mix" aria-label="차량으로 운반할 때 혼재 여부"><h4>차량으로 운반할 때 혼재 여부</h4>'+
 (R.head?'<p class="mix-head '+R.tone+'">'+esc(R.head)+'</p><p class="mix-sub">'+esc(R.cars.length>1?'한 차량에 함께 실을 수 없는 유별이 있습니다.':R.pairs.length?'유별이 달라도 혼재가 허용되는 조합입니다.':R.on.length>1?'같은 유별이어서 혼재 금지 대상이 아닙니다.':'지정수량 10분의 1 이하인 위험물에는 혼재 금지가 적용되지 않습니다.')+'</p>':'')+
 (hintStale('R:별표 19',lawDate(c))?note('개정된 조문이 있어 원문을 먼저 확인하세요. 아래는 개정 전 기준입니다.','bad'):'')+
 (R.cars.length>1?'<ol class="mix-rooms">'+R.cars.map((l,i)=>'<li><b>차량 '+(i+1)+'</b><span>'+esc(mixGroups(l))+'</span></li>').join('')+'</ol>':'')+
 (R.pairs.length?'<ul class="mix-rows topgap">'+R.pairs.map(p=>'<li><div><span>'+esc(names(p.a))+'</span><i>↔</i><span>'+esc(names(p.b))+'</span></div>'+badge(p.ok?'혼재 가능':'혼재 금지',p.ok?'good':'bad')+'</li>').join('')+'</ul>':'')+
 (R.off.length?'<dl><div><dt>적용 제외</dt><dd>'+esc(R.off.map(x=>x.name+' '+prettyNumber(fmt(x.v,3))+'배').join(', '))+': 지정수량 10분의 1 이하여서 다른 유별과 함께 실을 수 있음</dd></div></dl>':'')+
 '<h5 class="mix-tt">유별 혼재 기준표</h5>'+mixTable(has,(a,b)=>moveOk(a,b)?['ok','○','혼재 가능']:['no','×','혼재 금지'])+
 '<dl><div><dt>고압가스</dt><dd>위험물과 함께 적재 금지(소방청장이 고시한 것은 제외)</dd></div></dl><div class="refs">'+refs('R:별표 19')+'</div></section>';
}
// 계산기 탭: 같은 품목으로 보관과 운반을 바꿔 가며 본다.
const mixMode=()=>state.view==='tools'&&state.tools==='mix'&&state.toolValues.mixMode==='move'?'move':'keep';
const mixPanel=c=>mixMode()==='move'?moveHTML(c):mixHTML(c)+(state.view==='tools'&&state.tools==='mix'?keepTable(c):'');
function mixTool(c){
 const move=mixMode()==='move',tabs='<div class="mix-mode" role="group" aria-label="확인할 기준">'+[['keep','보관할 때'],['move','차량으로 운반할 때']].map(([k,t])=>button(t,'mix-mode',(k==='move')===move?'on':'','data-mode="'+k+'" aria-pressed="'+((k==='move')===move)+'"')).join('')+'</div>';
 if(!move)return tabs+(new Set(mixItems(c).list.map(x=>x.no)).size<2?note('보관할 시설을 고르고 품목을 2개 이상 추가하면 이격거리가 나옵니다.'):'')+calcBody(c,false,true,select('facility','보관 시설',c.facility,facilityOptions(c)))+'<div class="row">'+button('시설 의무까지 이어서 판단','go-calc')+'</div>';
 return tabs+'<section class="card"><h2>운반 혼재 여부</h2><p class="muted">한 차량에 실을 품목을 넣으세요. 수량은 지정수량 10분의 1 이하인지 가릴 때만 쓰며, 비워도 판정합니다.</p><div id="materialRows">'+materialRows(c)+'</div><div class="row topgap">'+button('＋ 품목 추가','add-material')+button('품목 초기화','clear-material','small danger')+'</div><div id="mixResult" aria-live="polite">'+moveHTML(c)+'</div></section>';
}
// 체크리스트: 입력한 품목과 시설에 맞는 이격거리를 답으로 적는다. 제목·근거를 고정해 품목이 바뀌어도 메모가 이어진다.
const MIX_TASKS=['install','change','complete','quantity','inspection','temporary'];
function mixCheck(c){
 if(!MIX_TASKS.includes(c.task))return [];
 const put=(h,ref)=>[{...I('함께 보관하는 위험물의 이격거리','R:별표 18','I'),h:{t:'위험물 혼재 가능 여부와 이격거리',h},rx:ref}];
 // 유별이 다른데 판정하지 못하면 항목을 숨기지 않고 이유를 적는다.
 if(new Set(mixItems(c).list.map(x=>x.g)).size>1){
  if(c.samePlace==='no')return put('다른 장소에 따로 보관하는 것으로 선택해 판정하지 않음. 한 저장소에 함께 둔다면 시설·위험물 단계에서 같은 장소에 보관을 선택','R:별표 18 Ⅲ제2호');
  if(!f(c.facility))return put('시설 유형을 선택하면 함께 저장할 수 있는지 표시됩니다.','R:별표 18 Ⅲ제2호');
 }
 const R=mixResult(c);if(!R||!R.F||!R.head&&!R.extra.length)return [];
 const h=[R.rooms.length>1&&(R.rows.every(p=>p.s==='no')?'함께 저장 금지':'함께 저장할 수 없는 조합 있음'),R.head&&R.head+(R.handle?'('+R.F.name+'는 저장소가 아님)':''),...(R.rooms.length>1?R.rooms.map((l,i)=>(i+1)+'번 장소: '+mixGroups(l)+(new Set(l.map(x=>x.g)).size>1?', 유별 사이 1m 이상':'')):[]),...(R.rooms.length===1&&R.rows.length?[mixGroups(R.list)+': 유별로 모아 정리']:[]),...R.rows.filter(p=>p.s==='ask').map(p=>p.a+' ↔ '+p.b+': 시설·위험물 단계의 질문에 답하면 정해짐'),...(no=>no.length<=3?no.map(p=>p.a+' ↔ '+p.b+': '+p.why):['함께 저장할 수 없는 조합 '+no.length+'건은 시설·위험물 단계의 조합별 판정에 표시'])(R.rows.filter(p=>p.s==='no')),...R.extra.map(([k,v])=>k+': '+v)].filter(Boolean).join('\n');
 return put(h,R.ref);
}
document.addEventListener('change',e=>{const el=e.target.closest?.('[data-mix]');if(!el)return;const c=calcContext(),r=c.materials[Number(el.dataset.mix)];if(!r)return;r.mix=el.value;resetChecks(c);render()});

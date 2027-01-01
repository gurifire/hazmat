/* 실무 편람: ① 수량·용량별 업무 ② 시설별 위치·구조·설비, 소화설비 ③ 업무별 별표·서식(별도 메뉴)
   ①의 기준값은 val()로 읽으므로 법령 개정이 자동 반영된다. ②의 문장은 guide-text*.js(원문 요약). */
const ALL_FAC=FACILITIES.map(x=>x.id),facMap=(ids,v)=>Object.fromEntries(ids.map(i=>[i,v]));
// 조건: [정렬값, 표시문]. 시설별로 언제 그 업무가 생기는지.
function dutyGuide(D){
 const V=k=>val(k,D),x=(n,t='')=>[n,num(n)+'배 이상'+t],L=(n,t='')=>[1e9+n,'탱크 용량 '+num(n)+'L 이상'+t],any=(t='전부 해당')=>[0,t],one=[1,'지정수량 이상'];
 const pv={...Object.fromEntries(['1','2','3','8','13'].map(i=>[i,x(V('prevent.'+i))])),'9':any(),'12':any()};
 const ug=[2,'지하에 매설한 취급탱크가 있으면'];
 return [
 {n:'설치허가, 변경허가, 완공검사',t:'install',r:'L:제6·9조',f:facMap(ALL_FAC,one)},
 {n:'위험물안전관리자 선임, 안전교육',t:'manager',r:'L:제15·28조;E:제13조·별표 6',f:facMap(ALL_FAC.filter(i=>i!=='7'),one)},
 {n:'위험물운송자 자격, 운송기준',t:'education',r:'L:제21조;E:제19조;R:별표 21',f:{'7':any()}},
 {n:'탱크안전성능검사(충수·수압)',t:'tanktest',r:'L:제8조;E:제8조',f:{...facMap(['3','4','5','6','7','10'],[3,'액체위험물 탱크가 있으면']),...facMap(['1','13'],[3,'지정수량 이상 액체위험물 탱크가 있으면'])}},
 {n:'탱크안전성능검사(기초·지반, 용접부)',t:'tanktest',r:'E:제8조·별표 4',f:{'3':L(V('tankGround'),' (특정옥외탱크)')}},
 {n:'탱크안전성능검사(암반탱크)',t:'tanktest',r:'E:제8조·별표 4',f:{'9':any()}},
 {n:'한국소방산업기술원 기술검토',t:'install',r:'E:제6조;R:제9조',f:{'1':x(V('techRatio')),'13':x(V('techRatio')),'3':L(V('techTank')),'9':any()}},
 {n:'예방규정 작성·제출',t:'prevention',r:'L:제17조;E:제15조',f:pv},
 {n:'예방규정 이행실태 평가',t:'prevention',r:'L:제17조제4항;E:제15조',f:facMap(['1','2','3','8','9','12','13'],x(V('evaluation'),'(예방규정 대상 중)'))},
 {n:'정기점검, 결과 제출',t:'periodic',r:'L:제18조;E:제16조',f:{...pv,'5':any(),'7':any()}},
 {n:'정기점검(지하 취급탱크)',t:'periodic',r:'E:제16조',f:facMap(['1','10','13'],ug)},
 {n:'정기검사, 구조안전점검',t:'periodic',r:'L:제18조제3항;E:제17조;R:제65·70조',f:{'3':L(V('regular'),' (특정·준특정)')}},
 {n:'자체소방대',t:'brigade',r:'L:제19조;E:제18조·별표 8;R:제73조',f:{...facMap(['1','13'],x(V('brigade'),'(사업소 제4류 합계)')),'3':x(V('brigadeTank'),'(제4류)')}},
 {n:'경보설비',r:'R:제42조;R:별표 17 Ⅱ제1호',f:{...facMap(ALL_FAC.filter(i=>!['7','12'].includes(i)),x(10)),'12':any()}},
 {n:'자동화재탐지설비',r:'R:별표 17 Ⅱ제1호',f:{'1':[100,'100배 이상(옥내 취급)'],'13':[100,'100배 이상(옥내 취급)'],'2':x(100)}},
 {n:'자동화재탐지설비, 자동화재속보설비',r:'R:별표 17 Ⅱ제1호',f:{'3':L(10000000,' (특수인화물·제1석유류·알코올류)')}},
 {n:'소화난이도 Ⅱ 소화설비',r:'R:별표 17 Ⅰ제2호',f:{'1':x(10),'13':x(10),'2':x(10),'8':[10,'10배 이상(제1석유류·알코올류·인화성고체)']}},
 {n:'소화난이도 Ⅰ 소화설비',r:'R:별표 17 Ⅰ제1호',f:{'1':x(100),'13':x(100),'2':x(150),'8':[100,'100배 이상(제1석유류·알코올류·인화성고체)'],'12':any()}},
 {n:'피뢰설비',r:'R:별표 4·별표 5·별표 6·별표 15',f:{...facMap(['1','2','3','13'],x(10)),'12':any()}},
 {n:'방유제 간막이 둑',r:'R:별표 6',f:{'3':L(10000000)}},
 {n:'용량·수량 한도',r:'R:별표 7·별표 9·별표 10·별표 13·별표 14',f:{'4':[1e12,'40배 이하(제4석유류·동식물유류 외 제4류 2만 L 이하), 단층 외 건축물 2층 이상은 10배 이하(5천 L 이하)'],'6':[1e12,'탱크 1기 600L 이하, 3기 이하'],'7':[1e12,'알킬알루미늄등 1,900L 미만'],'10':[1e12,'전용탱크 5만 L(고속국도 6만 L), 보일러용 1만 L, 폐유탱크 합계 2,000L 이하'],'11':[1e12,'제1종 20배 이하, 제2종 40배 이하']}}
 ];
}
// 안전관리자 자격: 이 범위 안이면 기능사(경력 무관)·교육이수자·소방공무원경력자도 가능. 그 밖은 기능장·산업기사 또는 2년 이상 경력 기능사.
const O2='제2석유류·제3석유류·제4석유류·동식물유류';
const SUPPLY_TANK=', 또는 보일러·버너 등에 공급하는 탱크저장소, 또는 선박·철도·항공기 주유취급소의 고정주유설비에 공급하는 탱크저장소로서 250배 이하(제1석유류는 100배 이하)';
const MANAGER_EASY={'1':'제4류만 5배 이하','2':'제4류만 5배 이하, 또는 알코올류·'+O2+'만 40배 이하','3':'제4류만 5배 이하, 또는 '+O2+'만 40배 이하'+SUPPLY_TANK,'4':'제4류만 5배 이하, 또는 '+O2+'만'+SUPPLY_TANK,'5':'제4류만 40배 이하, 또는 제1석유류·알코올류·'+O2+'만 250배 이하'+SUPPLY_TANK,'6':'제4류만','8':'제4류만 40배 이하','9':SUPPLY_TANK.slice(5),'10':'모든 주유취급소','11':'제4류만 5배 이하, 또는 제1석유류·알코올류·'+O2+'만','13':'보일러 등 소비, 옮겨 담기·차량탱크 주입으로 제4류(특수인화물 제외) 50배 이하(제1석유류·알코올류 10배 이하), 제4류만 10배 이하, '+O2+'만 20배 이하, 농어촌 자가발전시설'};
const guideHold=(r,D)=>holdsFor(r,D).length?' <span class="needs-open">개정, 원문 확인</span>':'';
const refRow=r=>'<section class="guide-row"><h3>원문</h3><div class="refs">'+refs(r)+'</div></section>';
function parseGuide(raw){const G={};let c,p;for(const l of raw.split('\n')){if(!l)continue;if(l[0]==='@'){c=G[l.slice(1)]=[];continue}const i=l.indexOf('|');if(l[0]==='='){p={k:l.slice(1,i),t:l.slice(i+1),a:[]};c.push(p)}else (p&&c.length?p.a:c).push([l.slice(0,i),l.slice(i+1)])}return G}
const GUIDE=parseGuide(GUIDE_TEXT+GUIDE_TEXT2),FIRE=(()=>{const G={};let c;for(const l of FIRE_TEXT.split('\n')){if(!l)continue;if(l[0]==='@')c=G[l.slice(1)]=[];else{const i=l.indexOf('|');c.push([l.slice(0,i),l.slice(i+1)])}}return G})();
// 괄호 밖의 쉼표에서만 나눈다.
function splitTop(s){const o=[''];let d=0;for(let i=0;i<s.length;i++){const c=s[i];if(c==='(')d++;else if(c===')')d--;if(!d&&c===','&&s[i+1]===' '){o.push('');i++}else o[o.length-1]+=c}return o}
// 괄호 속 단서는 흐리게 적는다.
function dimParen(s){let o='',d=0,b='';for(const c of String(s)){if(c==='(')d++;if(d)b+=c;else o+=esc(c);if(c===')'&&d&&!--d){o+=b.length>4?'<small class="gp">'+esc(b)+'</small>':esc(b);b=''}}return o+esc(b)}
const SIZE=/^((?:\d[\d,.]*(?:배|L|mm|㎡|MPa) (?:이하|초과|미만|이상) )+)(.+)$/;
// 「10배 이하 3m, 20배 이하 5m」처럼 크기마다 값이 다른 줄은 표로 바꾼다.
function sizeTable(items,head){
 const m=items.map(x=>x.match(SIZE));if(m.length<2||m.some(x=>!x))return '';
 const more=m.slice(0,-1).every(x=>!/이상$/.test(x[2]))&&/ 이상$/.test(m[m.length-1][2]),v=m.map(x=>x[2].replace(more?/ 이상$/:/$^/,'').split('/')),n=v[0].length,slash=n>1&&v.every(x=>x.length===n);
 if(m.length<3&&!slash)return '';
 const unit=x=>{const u=(x[x.length-1].match(/^[\d.]+([a-z㎡㎠]+)$/)||[])[1];return x.map(y=>/^[\d.]+$/.test(y)&&u?y+u:y)},h=slash&&head.length===n?head:null;
 return '<table class="gt'+(slash?' s':'')+'">'+(h?'<thead><tr><th>구분</th>'+h.map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead>':'')+'<tbody>'+m.map((x,i)=>'<tr><th>'+esc(x[1].trim())+'</th>'+(slash?unit(v[i]):[v[i].join('/')]).map(y=>'<td>'+dimParen(y)+(more&&y!=='없음'?' 이상':'')+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
}
// 기준 한 줄을 문장마다 나누고, 「이름: 내용」과 길게 이어진 내용은 목록으로 보여 준다.
function easyText(t,title=''){
 const parts=s=>((s.match(/\(([^()]*\/[^()]*)\)/)||[])[1]||'').split('/').map(x=>x.trim()).filter(Boolean),ul=a=>'<ul class="gl">'+a.map(x=>'<li>'+dimParen(x)+'</li>').join('')+'</ul>';
 return String(t).split(/\. (?=\S)/).map(s=>{
  const m=s.match(/^((?:[^:(]|\([^()]*\)){1,44}): (.+)$/);let k=m?m[1]:'',b=m?m[2]:s,k0='';
  if(!k){const i=b.search(/\d[\d,]*배 (?:이하|미만) /);if(i>1&&i<24&&b[i-1]===' '&&splitTop(b.slice(i)).every(x=>SIZE.test(x)))k0=b.slice(0,i)}
  if(k0&&sizeTable(splitTop(b.slice(k0.length)),parts(k0))){k=k0.trim();b=b.slice(k0.length)}
  const it=splitTop(b),tb=sizeTable(it,parts(k).length?parts(k):parts(title));if(tb){const kk=parts(k).length?k.replace(/\([^()]*\/[^()]*\)/,''):k;return '<div class="gs">'+(kk?'<b>'+dimParen(kk)+'</b>':'')+tb+'</div>'}
  if(it.length>2&&b.length>(k?24:45)||k&&it.length>1&&b.length>40){
   // 끝에만 적은 「이상」은 앞의 길이에도 걸린다.
   if(/\d(?:m|cm|mm)(?:\([^)]*\))? 이상(?:\([^)]*\))?$/.test(it[it.length-1]))for(let i=0;i<it.length-1;i++)it[i]=it[i].replace(/(\d(?:m|cm|mm)(?:\([^)]*\))?)$/,'$1 이상');
   if(/ 중 하나$/.test(b)){k=(k?k+' ':'')+'(다음 중 하나)';it[it.length-1]=it[it.length-1].replace(/ 중 하나$/,'')}
   if(!k){const x=it[0].match(/^(.{2,18}?)(?:은|는) (.+)$/);if(x&&!it.slice(1).some(y=>/[가-힣)](?:은|는) /.test(y.replace(/\([^)]*\)/g,'')))){k=x[1];it[0]=x[2]}}
   return '<div class="gs">'+(k?'<b>'+dimParen(k)+'</b>':'')+ul(it)+'</div>'}
  return '<div class="gs">'+(k?'<b>'+dimParen(k)+'</b> ':'')+'<span>'+dimParen(b)+'</span></div>'}).join('');
}
const guideParts=a=>a.map(p=>'<details class="guide-part"><summary>'+(p.k?'<b>'+esc(p.k)+'</b> ':'')+esc(p.t)+'</summary><dl class="gd">'+p.a.map(([k,t])=>'<div><dt>'+esc(k?k+(/^\d/.test(k)?'호':'목'):'')+'</dt><dd>'+easyText(t,p.t)+'</dd></div>').join('')+'</dl></details>').join('');
// 시설별 소화·경보·피난설비: 어떤 곳이 해당하고 무엇을 설치하는지 나눠 보여 준다. ~ 제외, % 단서, & 여러 경우
const GRADE_REF={'소화난이도 Ⅰ':'Ⅰ제1호','소화난이도 Ⅱ':'Ⅰ제2호','소화난이도 Ⅲ':'Ⅰ제3호','Ⅰ·Ⅱ가 아닌 곳':'Ⅰ제3호','경보설비':'Ⅱ제1호','피난설비':'Ⅲ'};
// 10배 미만이라 의무는 아니지만 별표 17의 자동화재탐지설비 기준에는 들 수 있는 조건
const ALARM_LOW={'1':'연면적 500㎡ 이상이면','2':'위의 연면적, 처마높이, 건축물 조건에 해당하면','4':'위의 자동화재탐지설비 조건에 해당하면','10':'옥내주유취급소이면','13':'위의 연면적, 건축물 조건에 해당하면'};
function fireGrades(a,fac){
 const li=x=>{const [c,ex]=x.split('~'),[m,but]=c.split('%');return '<li>'+esc(m)+(but?'<small>단, '+esc(but)+'</small>':'')+(ex?'<small>제외: '+esc(ex)+'</small>':'')+'</li>'};
 // 조건이 여럿이면 하나만 맞아도 되는지, 자동화재탐지설비는 10배 이상이 전제인지를 제목 칸에 적는다(제42조제1항, 별표 17 Ⅱ)
 const when=(k,n,many)=>{const t=/생략할 수 있는 경우$/.test(n)?many&&'하나라도 맞으면 생략 가능':k==='경보설비'&&n==='자동화재탐지설비'?'지정수량의 10배 이상이고, '+(many?'하나라도 맞으면 설치':'아래에 맞으면 설치'):n==='유도등'&&many&&'하나라도 맞으면 설치';return t?'<small>'+t+'</small>':''};
 return a.map(([k,t])=>{const [c,s]=t.split('^'),cs=c?c.split(';'):[],rows=s.split(';').map(x=>x.split('=')),grade=/^소화난이도|^Ⅰ·Ⅱ/.test(k);
  return '<div class="fg"><h3>'+esc(k)+(grade?'<small>소화설비</small>':'')+'</h3>'+'<div class="fg-s">'+(cs.length?'<h4>해당하는 곳'+(cs.length>1?'<small>하나라도 맞으면 해당'+(k==='소화난이도 Ⅱ'?'(Ⅰ이면 Ⅰ 기준)':'')+'</small>':'')+'</h4><ul class="gl">'+cs.map(li).join('')+'</ul></div><div class="fg-s"><h4>'+(grade?'설치할 소화설비':'설치할 것')+'</h4>':grade?'<h4>설치할 소화설비</h4>':'')+
  (grade?'<dl class="fg-kit">'+rows.map(([n,v])=>{const m=v.match(/^(.+) 중 하나$/),q=m?splitTop(m[1]):[v];return '<div><dt>'+esc(n)+(m?'<small>다음 중 하나</small>':'')+'</dt><dd><ul class="gl">'+q.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></dd></div>'}).join('')+'</dl></div>':'</div>'+rows.map(([n,v])=>'<div class="fg-s"><h4>'+esc(n)+when(k,n,v.split('&').length>1)+'</h4><ul class="gl">'+v.split('&').map(li).join('')+'</ul></div>').join(''))+(k==='경보설비'&&ALARM_LOW[fac]?'<p class="fg-w">지정수량의 10배 미만이면 의무 대상이 아님(위험물관리법 시행규칙 제42조제1항).<br>다만 '+ALARM_LOW[fac]+' 의무는 아니어도 자동화재탐지설비를 설치할지 검토</p>':'')+'<div class="refs">'+refs(k==='경보설비'&&fac==='7'?'R:제42조':'R:별표 17 '+GRADE_REF[k]+(k==='경보설비'&&fac==='12'?';R:별표 15 Ⅳ제14호':'')+(k==='경보설비'&&fac!=='12'?';R:제42조제1항':''))+'</div></div>'}).join('');
}
// 소화·경보설비 공통(별표 17 Ⅰ-4·5, Ⅱ-2): 무엇을, 얼마나, 어디에 차례로 보여 준다.
const fireCommon=k=>{const [s,r]=FIRE['0'].find(x=>x[0]===k)[1].split('^');return {s,r:r.split(';').map(x=>x.split('='))}};
const factRows=(a,c='')=>'<dl class="fc-rows '+c+'">'+a.map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+(Array.isArray(v)?'<span class="fc-tags">'+v.map(x=>'<span>'+esc(x)+'</span>').join('')+'</span>':esc(v).replace(/\. (?=\S)/g,'.<br>'))+'</dd></div>').join('')+'</dl>';
function fitView(){
 const n=state.guide.fit??9,g=FIT_KIND[n][0],subs=FIT_KIND.map((x,i)=>[...x,i]).filter(x=>x[0]===g),first=FIT_KIND.findIndex.bind(FIT_KIND);
 const chip=(t,i,on,d)=>'<button type="button" class="btn'+(on?' on':'')+'" aria-pressed="'+on+'" data-fit="'+i+'"><b>'+esc(t)+'</b>'+(d?'<small>'+esc(d)+'</small>':'')+'</button>',groups=[...new Set(FIT.map(x=>x[0]))];
 const list=ok=>groups.map(t=>[t,FIT.filter(x=>x[0]===t&&(x[2][n]==='o')===ok&&x[2][n]!=='a').map(x=>x[1])]).filter(x=>x[1].length);
 const some=FIT.filter(x=>x[2][n]==='a').map(x=>x[1]==='스프링클러'?['스프링클러','면적에 따른 살수밀도 기준을 채울 때만']:['이산화탄소 소화기','폭발 위험이 없는 장소에서만']);
 const kinds=[...new Set(FIT_KIND.map(x=>x[0]))],NAT={'제1류':'산화성고체','제2류':'가연성고체','제3류':'자연발화성·금수성','제4류':'인화성액체','제5류':'자기반응성','제6류':'산화성액체'},row=(t,a,c)=>'<h3>'+t+'</h3><div class="fc-chips '+c+'">'+a.map(t=>chip(t,first(x=>x[0]===t),t===g,NAT[t])).join('')+'</div>',sub=(subs.length>1?'<div class="fc-chips sub">'+subs.map(x=>chip(x[1],x[2],x[2]===n)).join('')+'</div>':'');
 return row('저장·취급하는 위험물',kinds.slice(2),'')+sub+row('위험물이 아닌 곳',kinds.slice(0,2),'two')+
 '<div class="fc-fit ok"><h3><i aria-hidden="true">○</i> '+esc(FIT_KIND[n][1]||g)+'에 쓸 수 있는 것</h3>'+factRows(list(true))+'</div>'+(some.length?'<div class="fc-fit some"><h3><i aria-hidden="true">△</i> 조건이 맞을 때만</h3>'+factRows(some)+'</div>':'')+'<div class="fc-fit no"><h3><i aria-hidden="true">✕</i> 맞지 않는 것(적응성 없음)</h3>'+factRows(list(false))+'</div>';
}
const KIT_REF={'대형수동식소화기':'R:별표 17 Ⅰ제5호파목','소형수동식소화기 등':'R:별표 17 Ⅰ제5호하목','옥내소화전':'R:별표 17 Ⅰ제5호마목','옥외소화전':'R:별표 17 Ⅰ제5호바목','스프링클러':'R:별표 17 Ⅰ제5호사목','물분무':'R:별표 17 Ⅰ제5호아목','포':'R:별표 17 Ⅰ제5호자목','불활성가스·할로젠화합물·분말':'R:별표 17 Ⅰ제5호차·카·타목','자동화재탐지설비':'R:별표 17 Ⅱ제2호;R:제42조'};
function fireCommonView(){
 const need=fireCommon('소요단위'),power=fireCommon('능력단위'),more=fireCommon('더 둘 것'),ref=(r)=>'<div class="refs">'+refs(r)+'</div>',ch=changesOf('R','별표 17').filter(z=>z.ef<=TODAY()&&z.kind!=='wording');
 return (ch.length?note('개정된 '+ch.map(z=>z.part+'('+kday(z.ef)+' 시행)').join(', ')+'이 있습니다. 아래 요약은 개정 전 기준이니 원문을 먼저 확인하세요.','bad'):'')+
 '<section class="card fc"><h2>1. 맞는 소화설비 찾기</h2><div id="fitBody">'+fitView()+'</div>'+ref('R:별표 17 Ⅰ제4호')+'</section>'+
 '<section class="card fc"><h2>2. 필요한 수량 계산</h2><p class="muted">필요한 양(소요단위)을 구하고, 소화기 등의 능력단위로 채웁니다. 얼마나 채울지는 「시설별 설치기준」에 나옵니다.</p>'+
 '<h3>① 소요단위 1이 되는 크기</h3>'+factRows(need.r)+'<div class="flow-tip calc-ex"><b>계산 예</b><p>외벽이 내화구조인 제조소 500㎡에서 휘발유 4,000L를 취급할 때</p>'+factRows([['건축물 500㎡ ÷ 100㎡','5'],['휘발유 지정수량의 20배 ÷ 10배','2'],['합계','소요단위 7']],'num')+'</div>'+
 '<h3>② 하나가 채우는 능력단위</h3>'+factRows(power.r,'num')+'<h3>③ 따로 더 두는 경우</h3><div class="fc-more">'+factRows(more.r)+'</div>'+ref('R:별표 17 Ⅰ제5호가·나·라목;R:별표 17 Ⅰ제1호나목')+'</section>'+
 '<section class="card fc"><h2>3. 설비별 설치방법</h2><p class="muted">설비를 누르면 거리, 물의 양, 압력이 나옵니다.</p>'+
 FIRE['0'].slice(3).map(([k])=>{const x=fireCommon(k);return '<details class="guide-part fc-kit"><summary><b>'+esc(k)+'</b><small>'+esc(x.s)+'</small></summary>'+factRows(x.r)+ref(KIT_REF[k])+'</details>'}).join('')+'</section>'+
 note('실무 확인용 요약입니다. 처분·허가 판단은 원문의 단서와 소방청 고시까지 확인하세요.','warn');
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-fit],[data-std]');if(!b)return;const g=state.guide;
 if(b.dataset.std){g.from=b.dataset.std==='fire'&&g.facility!=='0'?g.facility:'';g.facility=b.dataset.std==='fire'?'0':'';render();return}
 const box=$('#fitBody');g.fit=Number(b.dataset.fit);box.innerHTML=fitView();box.querySelector('[data-fit="'+g.fit+'"]:last-of-type')?.focus({preventScroll:true})});
function standardGuideView(fac){
 if(fac==='0')return fireCommonView();
 const x=f(fac),D=TODAY(),ch=['별표 17','별표 '+x.annex,...(fac==='13'?['별표 4']:[])].flatMap(p=>changesOf('R',p)).filter(z=>z.ef<=D&&z.kind!=='wording');
 return (ch.length?note('개정된 '+ch.map(z=>z.part+'('+kday(z.ef)+' 시행)').join(', ')+'이 있습니다. 아래 요약은 개정 전 기준이니 원문을 먼저 확인하세요.','bad'):'')+
 '<section class="card"><div class="row spread"><h2>위치·구조·설비 기준</h2>'+button('모두 펼치기','guide-open','small')+'</div><div class="refs">'+refs('R:제'+x.article+'조·별표 '+x.annex)+'</div><p class="muted">"60분 방화문"은 60분+방화문 또는 60분방화문, "30분 이상 방화문"은 여기에 30분방화문까지 포함합니다. "호"는 별표의 호 번호입니다.</p>'+
 guideParts(GUIDE[fac])+(fac==='13'?'<h3 class="guide-sub">준용하는 제조소 기준(별표 4 Ⅰ~Ⅹ)</h3>'+guideParts(GUIDE['1'].filter(p=>!['Ⅺ','Ⅻ'].includes(p.k))):'')+'</section>'+
 '<section class="card"><h2>'+esc(x.name)+'의 소화·경보·피난설비</h2>'+(FIRE[fac].filter(([k,v])=>/^소화난이도/.test(k)&&v[0]!=='^').length>1?'<p class="muted">소화설비는 소화난이도 등급마다 다릅니다. 「해당하는 곳」으로 등급을 찾고, 그 상자의 「설치할 소화설비」를 봅니다.</p>':'')+'<div class="refs">'+refs('R:제41~43조')+'</div>'+fireGrades(FIRE[fac],fac)+'</section>'+
 note('실무 확인용 요약입니다. 처분·허가 판단은 원문의 단서와 소방청 고시까지 확인하세요.','warn');
}
// ③ [법령, 별표·서식, 이름, 핵심 여부]
const K=1;
const FORMS=[
['설치허가','install',[['R','서식 1','설치허가신청서',K],['R','서식 2','이송취급소 설치허가신청서'],['R','서식 3','구조설비명세표(제조소, 일반취급소)',K],['R','서식 4','구조설비명세표(옥내저장소)'],['R','서식 5','구조설비명세표(옥외탱크저장소)'],['R','서식 6','구조설비명세표(옥내탱크저장소)'],['R','서식 7','구조설비명세표(지하탱크저장소)'],['R','서식 8','구조설비명세표(간이탱크저장소)'],['R','서식 9','구조설비명세표(이동탱크저장소)'],['R','서식 11','구조설비명세표(옥외저장소)'],['R','서식 12','구조설비명세표(암반탱크저장소)'],['R','서식 13','구조설비명세표(주유취급소)'],['R','서식 14','구조설비명세표(판매취급소)'],['R','서식 15','구조설비명세표(이송취급소)'],['R','서식 17의2','기술검토신청서(제조소, 일반취급소)'],['R','서식 18','기술검토신청서(옥외탱크, 암반탱크)'],['R','별표 1','이송취급소 첨부서류'],['E','별표 1','위험물 및 지정수량',K],['E','별표 2','저장소의 구분'],['E','별표 3','취급소의 구분'],['R','별표 25','수수료 및 교육비',K]]],
['시설 기준','',[['R','별표 4','제조소(안전거리 단축기준 포함)',K],['R','별표 5','옥내저장소'],['R','별표 6','옥외탱크저장소',K],['R','별표 7','옥내탱크저장소'],['R','별표 8','지하탱크저장소'],['R','별표 9','간이탱크저장소'],['R','별표 10','이동탱크저장소'],['R','별표 11','옥외저장소'],['R','별표 12','암반탱크저장소'],['R','별표 13','주유취급소',K],['R','별표 14','판매취급소'],['R','별표 15','이송취급소'],['R','별표 16','일반취급소',K],['R','별표 17','소화·경보·피난설비',K],['R','별표 18','저장·취급 기준',K]]],
['변경허가','change',[['R','별표 1의2','변경허가를 받아야 하는 경우',K],['R','서식 16','변경허가신청서',K],['R','서식 17','이송취급소 변경허가신청서'],['R','서식 17의2','기술검토신청서(제조소, 일반취급소)'],['R','서식 18','기술검토신청서(옥외탱크, 암반탱크)'],['R','별표 25','수수료']]],
['탱크안전성능검사','tanktest',[['R','서식 20','탱크안전성능검사(시험)신청서',K],['R','서식 21','탱크검사(시험)합격확인증'],['E','별표 4','탱크안전성능검사의 내용',K],['R','별표 25','수수료']]],
['완공검사','complete',[['R','서식 22','완공검사신청서(전부, 부분)',K],['R','서식 23','이송취급소 완공검사신청서'],['R','서식 24','완공검사합격확인증',K],['R','서식 25','완공검사합격확인증(이동탱크)'],['R','서식 26','합격확인증 재교부신청서']]],
['변경공사 중 가사용','usepart',[['R','서식 27','가사용승인신청서',K]]],
['품명·수량·배수 변경신고','quantity',[['R','서식 19','품명, 수량 또는 배수의 변경신고서',K],['E','별표 1','위험물 및 지정수량',K]]],
['지위승계','succession',[['R','서식 28','지위승계신고서',K]]],
['용도폐지','closure',[['R','서식 29','용도폐지신고서',K]]],
['사용 중지, 재개','pause',[['R','서식 29의2','사용(중지, 재개)신고서',K]]],
['위험물안전관리자','manager',[['R','서식 32','안전관리자 선임신고서',K],['E','별표 5','위험물취급자격자의 자격',K],['E','별표 6','시설별 안전관리자 자격',K]]],
['안전관리대행기관','',[['R','별표 22','지정기준'],['R','서식 33','지정신청서'],['R','서식 34','지정서'],['R','서식 35','변경신고서'],['R','서식 35의2','휴업, 폐업, 재개업 신고서']]],
['예방규정','prevention',[['R','서식 39','예방규정(제정, 변경)제출서',K]]],
['정기점검, 정기검사','periodic',[['R','서식 42','정기점검의뢰서'],['R','서식 43','정기점검결과서',K],['R','서식 44','정기검사(정밀, 중간)신청서',K],['R','서식 45','정기검사시기 변경승인신청서'],['R','서식 46','정기검사합격확인증'],['R','서식 39의2','구조안전점검 실시기간 연장신청서'],['R','서식 40','구조안전점검시기 연장신청서(부식방지 등)'],['R','서식 41','구조안전점검시기 연장신청서(저장관리 등)']]],
['안전교육','education',[['R','별표 24','교육 과정·기간',K],['R','별표 25','교육비']]],
['자체소방대','brigade',[['E','별표 8','화학소방자동차 및 인원',K],['R','별표 23','화학소방자동차 소화능력·설비',K]]],
['현장점검·소방검사','inspection',[['R','서식 47','소방검사서',K],['R','별표 18','저장·취급 기준',K],['R','별표 17','소화·경보·피난설비']]],
['행정처분, 과태료','enforce',[['R','별표 2','행정처분기준',K],['E','별표 9','과태료 부과기준',K],['R','별표 3','과징금 금액(제26조제1호)'],['R','별표 3의2','과징금 금액(제26조제2호)']]],
['운반, 운송, 용기','',[['R','별표 19','운반 기준(혼재기준 포함)',K],['R','별표 20','기계 하역 운반용기'],['R','별표 21','운송 시 준수사항',K],['R','서식 48','위험물안전카드'],['R','서식 30','위험물용기 검사신청서'],['R','서식 31','위험물용기검사합격확인증']]],
['탱크시험자','',[['E','별표 7','기술능력·시설·장비'],['R','서식 36','등록신청서'],['R','서식 37','등록증'],['R','서식 38','변경신고서']]]
];
// 시설별로 쓰는 별표·서식. 없으면 모든 시설 공통, 빈 배열이면 시설과 무관(시설 검색에서 제외).
const but=(...x)=>ALL_FAC.filter(i=>!x.includes(i)),TANKS=['1','3','4','5','6','7','9','10','13'];
const FORM_FAC={'R|서식 1':but('12'),'R|서식 2':['12'],'R|별표 1':['12'],'R|서식 3':['1','13'],'R|서식 4':['2'],'R|서식 5':['3'],'R|서식 6':['4'],'R|서식 7':['5'],'R|서식 8':['6'],'R|서식 9':['7'],'R|서식 11':['8'],'R|서식 12':['9'],'R|서식 13':['10'],'R|서식 14':['11'],'R|서식 15':['12'],'R|서식 17의2':['1','13'],'R|서식 18':['3','9'],
'R|서식 16':but('12'),'R|서식 17':['12'],'E|별표 2':['2','3','4','5','6','7','8','9'],'E|별표 3':['10','11','12','13'],
...Object.fromEntries(FACILITIES.map(x=>['R|별표 '+x.annex,[x.id]])),
'R|서식 20':TANKS,'R|서식 21':TANKS,'E|별표 4':TANKS,'R|서식 22':but('12'),'R|서식 23':['12'],'R|서식 24':but('7'),'R|서식 25':['7'],
'R|서식 32':but('7'),'E|별표 5':but('7'),'E|별표 6':but('7'),'R|서식 39':['1','2','3','8','9','12','13'],
'R|서식 42':['1','2','3','5','7','8','9','10','12','13'],'R|서식 43':['1','2','3','5','7','8','9','10','12','13'],
...Object.fromEntries(['44','45','46','39의2','40','41'].map(n=>['R|서식 '+n,['3']])),
'E|별표 8':['1','3','13'],'R|별표 23':['1','3','13'],'R|별표 21':['7'],'R|서식 48':['7'],
...Object.fromEntries(['R|별표 22','R|서식 33','R|서식 34','R|서식 35','R|서식 35의2','R|별표 19','R|별표 20','R|서식 30','R|서식 31','E|별표 7','R|서식 36','R|서식 37','R|서식 38'].map(k=>[k,[]]))};
// 그 시설의 별표가 준용하는 다른 시설의 별표(test_guide.py가 원문과 대조)
const ANNEX_USE={'1':[6,7,8],'2':[4],'3':[4],'4':[4,5,6],'5':[4,6,7],'6':[4,5,6,7,13],'7':[4,6,13],'8':[4],'9':[4,6],'10':[4,7,8,9,10],'11':[4],'12':[4],'13':[4,7,8,13]};
const FAC_WORDS={'7':'탱크로리 유조차 유조차량','10':'주유소 셀프주유소','12':'송유배관','13':'보일러 충전소'};
const FORM_WORDS={'R|별표 1의2':'변경허가 대상 구조 설비 변경','R|별표 2':'허가취소 사용정지 위반 차수','R|별표 3':'과징금','E|별표 9':'과태료 위반 금액','R|별표 18':'저장 취급 화기 온도 용기 적재 유별','R|별표 19':'운반용기 적재 혼재 위험등급','R|별표 21':'운송책임자 이동탱크 운송','R|별표 24':'교육 실무교육 강습','R|별표 25':'수수료 교육비','E|별표 1':'지정수량 품명 유별','E|별표 6':'자격 기능사 산업기사 기능장','E|별표 5':'자격 소방공무원경력자 교육이수자','R|서식 32':'선임 해임 퇴직','R|서식 43':'점검표 점검결과','R|서식 47':'검사 현장'};
const squash=s=>String(s||'').toLowerCase().replace(/[\s·.,()]/g,'');
// '제조소등'은 제조소·저장소·취급소 전체를 가리키는 법령 용어다.
function facMatch(q){return q.length<2?[]:q==='제조소등'?[...ALL_FAC]:FACILITIES.filter(x=>squash(x.name).includes(q)||q.includes(squash(x.name))||(FAC_WORDS[x.id]||'').split(' ').some(w=>w&&(w===q||q.length>2&&w.includes(q)))).map(x=>x.id)}
// 별표 4~17은 편람 요약문 안에서도 찾아 어느 부분인지 알려 준다.
function annexHit(p,q){const n=Number((p.match(/^별표 (\d+)$/)||[])[1]);if(!q||!n)return '';
 if(n===17){for(const k of ['0',...ALL_FAC])for(const [a,t] of FIRE[k])if(squash(a+t).includes(q))return a;return ''}
 const x=FACILITIES.find(x=>x.annex===n);if(!x)return '';const g=GUIDE[x.id],m=g.find(p=>p.k!=='부표'&&squash(p.t).includes(q))||g.find(p=>p.a.some(a=>squash(a[1]).includes(q)));return m?(m.k?m.k+' ':'')+m.t:''}
const fileUrl=n=>LAW_SITE+'LSW/flDownload.do?flSeq='+n;
function formLink([k,p,t,key,tag],q='',words=[]){const [,kind,no]=p.match(/^(별표|서식) (.+)$/),name=LAW_SHORT[k]+' '+p,[h,d]=LAW_DATA.files?.[k+'|'+p]||[0,0],dl=(n,l)=>n?'<a class="btn small" target="_blank" rel="noopener noreferrer" href="'+fileUrl(n)+'" aria-label="'+esc(name+' '+l+' 파일 받기')+'">'+l+'</a>':'';
 return '<li><div class="form-name"><strong>'+(words.length?lfMark(name,words):esc(name))+(key?' <b class="guide-key">핵심</b>':'')+(tag==='준용'?' <b class="guide-key">준용</b>':'')+'</strong><span>'+(words.length?lfMark(t,words):esc(t))+(tag&&tag!=='준용'?'<small>내용: '+(words.length?lfMark(tag,words):esc(tag))+'</small>':'')+'</span>'+lawMark(k,p)+'</div><div class="form-get">'+dl(h,'한글')+dl(d,'PDF')+directLink('원문',annexUrl(k,kind,no))+'</div>'+(words.length?formSnip(k,p,q,words):'')+'</li>'}
function formSearch(raw){
 const q=squash(raw),fac=facMatch(q);
 const pick=(g,x)=>{const [k,p,t,key]=x,id=k+'|'+p,own=FORM_FAC[id];
  if(fac.length){const n=Number((k==='R'&&p.match(/^별표 (\d+)$/)||[])[1]);
   if(!own||own.some(i=>fac.includes(i)))return [k,p,t,key,''];
   if(n&&fac.some(i=>ANNEX_USE[i].includes(n)))return [k,p,t,0,'준용']}
  if(!q||squash(g+(k==='E'?'영':'규칙')+p+t+(FORM_WORDS[id]||'')).includes(q))return [k,p,t,key,''];
  const h=!fac.length&&k==='R'?annexHit(p,q):'';return h?[k,p,t,key,h]:null};
 const own=x=>{const o=FORM_FAC[x[0]+'|'+x[1]];return x[4]==='준용'?0:fac.length&&o&&o.length<4?3:x[3]?2:1};
 return {fac,groups:FORMS.map(([g,t,a])=>[g,t,a.map(x=>pick(g,x)).filter(Boolean).sort((x,y)=>own(y)-own(x))]).filter(x=>x[2].length).sort((a,b)=>fac.length?(b[0]==='시설 기준')-(a[0]==='시설 기준'):0)};
}
function formGuideView(raw){
 const s=String(raw||'').trim(),{fac,groups}=formSearch(s),words=s.length>1?lawFind(s).words:[],n=new Set(groups.flatMap(g=>g[2].map(x=>x[0]+x[1]))).size;
 const local=!s||fac.some(i=>TEMP_TYPES.includes(i))||'임시저장 임시승인 조례 별지 승인신청서'.includes(s);
 return ((s&&n?'<p class="form-count" role="status">'+esc(fac.length?(fac.length>3?'"'+s+'" 시설 '+fac.length+'종':fac.map(i=>f(i).name).join(', '))+'에 쓰는 별표·서식 '+n+'개':'"'+s+'" 검색 결과 '+n+'개')+'</p>':'')+
 groups.map(([g,t,a])=>'<details class="guide-row form-group"'+(s?' open':'')+'><summary><b>'+esc(g)+'</b> <small>'+a.length+'개</small></summary>'+(t?taskPeriodText(t):'')+'<ul class="form-list">'+a.map(x=>formLink(x,s,words)).join('')+'</ul></details>').join('')+
 (local?'<details class="guide-row form-group"'+(s?' open':'')+'><summary><b>임시저장·취급(경기도 조례)</b></summary><p class="muted">별지 서식은 조례 전문에서 엽니다. 2027. 2. 17.부터 전부개정 조례를 적용합니다.</p><div class="refs">'+refs('O:제11조;N:제10조')+'</div></details>':''))||'<div class="empty">찾는 별표·서식이 없습니다.</div>';
}
function guideView(){
 const s=state.guide,tab=s.tab==='std'?'std':s.flow==='fac'?'fac':'work',fac=s.facility;
 if(tab==='work'&&s.work){main.innerHTML=workCard(s.work);return}
 const fire=tab==='std'&&fac==='0',pick='<div class="card guide-pick">'+(tab==='std'?'<div class="fc-pick">'+[['fac','시설별 설치기준','제조소·저장소·취급소'],['fire','소화·경보설비 설치기준','소화기·소화전·화재감지']].map(([k,n,d])=>'<button type="button" class="btn'+((k==='fire')===fire?' on':'')+'" aria-pressed="'+((k==='fire')===fire)+'" data-std="'+k+'"><b>'+n+'</b><small>'+d+'</small></button>').join('')+'</div>':'')+(fire?'':'<label class="field">제조소등<select id="guideFacility">'+(tab==='fac'?'<option value="">전체 시설</option>':'')+FACILITIES.map(x=>'<option value="'+x.id+'" '+((fac||(tab==='fac'?'':'1'))===x.id?'selected':'')+'>'+esc(x.name)+'</option>').join('')+'</select></label>')+'</div>';
 const say={work:'업무 묶음을 누르고 업무를 고르면 요약과 순서가 나옵니다.',fac:'시설을 고르면 허가부터 폐지까지 할 일이 나옵니다.',std:fire?'맞는 소화설비를 찾고 수량과 설치방법을 확인합니다.':'시설을 고르면 위치·구조·설비 기준이 나옵니다.'};
 main.innerHTML=head('업무흐름 및 기준','업무 순서와 시설 기준을 찾아보는 곳입니다.')+
 '<div class="tooltabs wc-tabs">'+[['work','업무별 흐름도'],['fac','시설별 흐름도'],['std','설치기준']].map(([k,t])=>'<button type="button" class="btn'+(tab===k?' on':'')+'" data-wc-tab="'+k+'">'+t+'</button>').join('')+'</div><p class="wc-say">'+say[tab]+'</p>'+(tab==='work'?'<div id="guideBody">'+situList()+'</div>':pick+'<div id="guideBody">'+(tab==='fac'?flowView(fac==='0'?'':fac):standardGuideView(fac||'1'))+'</div>');
 $('#guideFacility')?.addEventListener('change',e=>{s.facility=e.target.value;render()});
}
// 별표·서식 메뉴
function formsView(){
 const s=state.guide;
 main.innerHTML=head('별표·서식','법령 별표와 신청서·신고서를 한글이나 PDF로 받습니다.')+'<div class="card guide-pick"><label class="field">별표·서식 찾기<input id="formSearch" value="'+esc(s.q||'')+'" placeholder="예: 주유취급소, 방유제, 과태료, 서식 32"></label></div><div id="guideBody">'+formGuideView(s.q)+'</div>';
 $('#formSearch').addEventListener('input',e=>{s.q=e.target.value;$('#guideBody').innerHTML=formGuideView(s.q)});
}

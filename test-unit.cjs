// Dependency-free logic + view-markup tests. This does not emulate a real browser layout.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=__dirname, nodes=new Map(), listeners={};
function node(sel){if(!nodes.has(sel))nodes.set(sel,{innerHTML:'',textContent:'',style:{},value:'',classList:{remove(){},toggle(){}},addEventListener(){},querySelectorAll(){return[]}});return nodes.get(sel)}
const ctx=vm.createContext({console,TextEncoder,TextDecoder,Intl,Date,Math,JSON,Number,String,Array,Object,Map,Set,RegExp,BigInt,Blob,URL,Error,parseInt,parseFloat,confirm:()=>true,setTimeout:()=>0,clearTimeout(){},document:{querySelector:node,addEventListener:(k,f)=>listeners[k]=f},window:{addEventListener(){},scrollTo(){},print(){}},});
for(const file of ['materials.js','lawbase.js','data.js','lawdata.js','lawtext.js','lawtext-law.js','lawtext-ord.js','lawtext-more.js','deadline.js','criteria.js','needs.js','hints.js','penalty.js','mix.js','minor.js','xlsx.js','compare.js','hwpx.js','inspect.js','guide-text.js','guide-text2.js','guide.js','guide-flow.js','work-flow.js','manual.js','lawfind.js','app.js'])vm.runInContext(fs.readFileSync(path.join(root,'src',file),'utf8'),ctx,{filename:file});
const run=(s)=>vm.runInContext(s,ctx);
const results=[];
function test(name,fn){try{fn();results.push({name,pass:true})}catch(e){results.push({name,pass:false,error:e.message})}}
function equalExpr(s,expected){assert.deepEqual(JSON.parse(JSON.stringify(run(s))),expected)}
test('19개 업무, 13개 시설, 지정수량 품목 DB',()=>{equalExpr('[TASKS.length,FACILITIES.length]',[19,13]);assert.ok(run('MATERIALS.length')>=50);assert.equal(run('new Set(MATERIALS.map(x=>x.id)).size'),run('MATERIALS.length'))});
test('법정 시설 13개와 시행규칙 별표 4~16 일대일',()=>equalExpr('FACILITIES.map(x=>x.annex)',[4,5,6,7,8,9,10,11,12,13,14,15,16]));
test('제5류 전체 복수 지정수량 후보만 허용(종전 계산기 오류 방지)',()=>assert.ok(run("MATERIALS.filter(x=>x.group==='제5류').every(x=>JSON.stringify(x.options)==='[10,100]')")));
run("var m1=MATERIALS.find(x=>x.name==='인화성고체'),m2=MATERIALS.find(x=>x.name==='제1석유류 비수용성액체'),m5=MATERIALS.find(x=>x.group==='제5류');var calc=(q,d=m1.options[0],place='yes')=>ratio({samePlace:place,materials:[{mid:m1.id,q,d}]});");
for(const [name,q,cmpVal] of [['1배 미만 경계','999.999999',-1],['정확히 1배','1000',0],['1배 초과 경계','1000.000001',1]])test(name,()=>equalExpr("cmp(calc('"+q+"').total,integer(1))",cmpVal));
test('정확한 분수 합산: 다른 단위 품목 배수만 합산',()=>equalExpr("cmp(ratio({samePlace:'yes',materials:[{mid:m1.id,q:'500',d:1000},{mid:m2.id,q:'100',d:200}]}).total,integer(1))",0));
for(const [name,expr] of [['음수 수량','calc("-1").ok'],['공란 수량','calc("").ok'],['지수표기 수량','calc("1e6").ok'],['정밀도 초과','calc("1.1234567").ok'],['잘못된 지정수량','calc("100",20).ok'],['동일 장소 미확인','ratio({samePlace:"unknown",materials:[{mid:m1.id,q:"100",d:1000},{mid:m2.id,q:"100",d:200}]}).ok'],['품목 없음','ratio({samePlace:"yes",materials:[]}).ok'],['미확인 복수 후보','ratio({samePlace:"yes",materials:[{mid:m5.id,q:"10",d:10,confirm:false}]}).ok'],['허용되지 않은 지정수량 후보','ratio({samePlace:"yes",materials:[{mid:m5.id,q:"10",d:200,confirm:true}]}).ok']])test(name,()=>equalExpr(expr,false));
test('복수 후보 확인 후 계산',()=>equalExpr('ratio({samePlace:"yes",materials:[{mid:m5.id,q:"10",d:10,confirm:true}]}).ok',true));
test('0 수량 계산 및 0 표시',()=>equalExpr("ratioLabel(calc('0'))",'0'));
test('1/5 경계 미만 및 이상 분리',()=>{assert.match(run("classification(calc('199.999999'))"),/허가 대상 아님/);assert.match(run("classification(calc('200'))"),/지정수량 미만/)});
test('1에 반올림되는 경계값은 별도 표시',()=>{assert.match(run("ratioLabel(calc('999.999999'))"),/1 미만/);assert.match(run("ratioLabel(calc('1000.000001'))"),/1 초과/)});
test('윤년 날짜 산정',()=>equalExpr("dayAdd('2028-02-28',1)",'2028-02-29'));
test('연도 변경',()=>equalExpr("dayAdd('2026-12-31',1)",'2027-01-01'));
test('잘못된 날짜 차단',()=>equalExpr("dayAdd('2026-02-30',1)",''));
test('임시승인 1일·90일·91일 경계',()=>equalExpr("[periodEnd({start:'2026-12-23',period:'1'}),periodEnd({start:'2026-12-23',period:'90'}),periodEnd({start:'2026-12-23',period:'91'})]",['2026-12-23','2027-03-22','']));
test('시행일 전날/당일 자동 분기',()=>equalExpr("[era({basis:'2027-02-16'}),era({basis:'2027-02-17'})]",['종전','개정']));
test('개정 조례 제10조 위치도·배치도 D 분류, 종전은 I',()=>equalExpr("['2027-02-16','2027-02-17'].map(basis=>tempItems({basis}).filter(a=>a.title.includes('배치도'))[0].kind)",['I','D']));
test('개정 반복승인 체크항목 분기',()=>{assert.equal(run("tempItems({basis:'2027-02-16'}).some(a=>a.title.includes('반복승인 제한'))"),false);assert.equal(run("tempItems({basis:'2027-02-17'}).some(a=>a.title.includes('반복승인 제한'))"),true)});
test('시설 선택 후 기술기준 별표 연결',()=>assert.ok(run("facilityItems({facility:'9'}).some(a=>a.ref.includes('별표 12'))")));
test('임시저장 시설 목록 5개 유형 제한',()=>equalExpr("facilityOptions({task:'temporary'}).map(x=>x[0])",['2','3','4','7','8']));
test('예방규정 제조소 및 제4류 이외 일반취급소 10배 기준',()=>{assert.match(run("prevention({samePlace:'yes',materials:[{mid:m1.id,q:'10000',d:1000}]},'1','')"),/대상 후보/);assert.match(run("prevention({samePlace:'yes',materials:[{mid:m1.id,q:'10000',d:1000}]},'13','')"),/대상 후보/)});
test('암반·이송취급소 및 지하·이동탱크 점검 후보',()=>{assert.match(run("prevention({},'9','')"),/대상 후보/);assert.match(run("periodic({},'5','','')"),/대상 후보/)});
run("var c=makeCase('temporary');c.basis='2026-12-23';c.facility='2';c.start='2026-12-23';c.period='30';c.samePlace='yes';c.materials=[{mid:m1.id,q:'1000',d:'1000'}];");
test('미확인 상태에서 완료 차단',()=>assert.ok(run('blockers(c).length')>0));
test('해당 없음 사유 없으면 완료 미집계',()=>{run("c.checks[checklist(c)[0].id]={status:'na',note:''}");equalExpr('progress(c).done',0)});
test('해당 없음 사유 입력 후 완료 집계',()=>{run("c.checks[checklist(c)[0].id].note='사유 확인'");equalExpr('progress(c).done',1)});
test('모든 항목 확인 후 기록 완료 가능',()=>{run("for(const a of checklist(c))c.checks[a.id]={status:'ok',note:''}");equalExpr('blockers(c)',[])});
test('시설을 바꾸면 기준이 같은 항목만 확인 유지, 메모 유지',()=>{run("stampChecks(c);c.status='검토 기록 완료';var _n=Object.keys(c.checks).length,_sg=JSON.parse(JSON.stringify(c.checks));setField(c,'facility','8')");equalExpr("[checklist(c).filter(a=>['ok','na'].includes(c.checks[a.id]?.status)).every(a=>_sg[a.id].sig===checkSig(c,a)),Object.keys(c.checks).length===_n,c.status,Object.values(c.checks).some(x=>x.status==='unknown')]",[true,true,'진행 중',false])});
run(`var annexRow=(k,p)=>lfBuild().find(r=>r.k===k&&r.p===lawPart(p)),annexHas=(k,p)=>!!annexRow(k,p),annexHTML=(k,p)=>{const r=annexRow(k,p);return lfReader(k,r.p,[],lawHits(r,{...lawWhere(k,p,'',{mats:[]}),words:[]}))}`);
test('실측값은 조건이 바뀌면 새 기준으로 다시 판정',()=>equalExpr("(()=>{const c=makeCase('inspection');c.facility='3';c.samePlace='yes';c.materials=[{mid:'31',d:'200',q:'4000',confirm:true}];const L=()=>siteItems(c).filter(a=>a.ms),m=L().find(a=>a.ms.min);if(!m)return 'none';c.checks[m.id]={status:'ok',note:'n',value:String(m.ms.min)};const o={...m.ms};c.checks[m.id].status='fix';resetChecks(c);return [c.checks[m.id].status,c.checks[m.id].note,c.checks[m.id].value===String(o.min)]})()",['ok','n',true]));
test('개정 시행: 근거 조문이 바뀐 항목만 확인을 풀고, 완료 기록과 무관한 항목은 유지, 조건을 바꿔도 되살리지 않음',()=>{const r=JSON.parse(run(`(()=>{const keep=state.cases,S=LAW_DATA,mk=()=>{const c=makeCase('install');c.facility='2';c.basis='2027-06-01';c.samePlace='yes';c.materials=[{mid:'31',d:'200',q:'4000',confirm:true}];checklist(c).forEach(a=>c.checks[a.id]={status:'ok',note:'m'});stampChecks(c);return c};
 const c=mk(),d=mk();d.status='검토 기록 완료';state.cases=[c,d];const zero=lawRecheck();LAW_DATA={...S,changes:[...S.changes,{law:'R',part:'별표 5',ef:'2027-05-01',title:'옥내저장소',kind:'content',items:[]}]};
 const L=checklist(c),on=a=>/별표 5(?!\d)/.test(a.ref)&&/R:/.test(a.ref)&&a.gid!=='law',n=lawRecheck(),okAll=L.filter(a=>c.checks[a.id]).every(a=>(c.checks[a.id].status==='none')===on(a)),cnt=L.filter(a=>c.checks[a.id]&&on(a)).length,done=Object.values(d.checks).every(x=>x.status==='ok');resetChecks(c);const still=L.filter(a=>c.checks[a.id]&&on(a)).every(a=>c.checks[a.id].status==='none'),again=lawRecheck();
 // 문구만 바뀐 것은 유지
 const e=mk();Object.values(e.checks).forEach(x=>x.sig='zz');state.cases=[e];const word=lawRecheck();LAW_DATA=S;state.cases=keep;return JSON.stringify([zero,n===cnt&&n>0,okAll,done,still,again,word])})()`));assert.deepEqual(r,[0,true,true,true,true,0,0])});
test('문구에 법 이름을 붙여도 항목 id는 예전과 같아 저장된 기록이 이어짐',()=>equalExpr("['4','5','10'].map(f=>{const c=makeCase('prevention');c.facility=f;return checklist(c).some(a=>a.id==='task:1chz3cj')})",[true,true,true]));
test('sig·was는 저장 파일을 다시 읽어도 유지, 이상한 값은 버림',()=>equalExpr("(()=>{const c=makeCase('install');c.facility='2';const [a,b]=checklist(c);c.checks[a.id]={status:'none',note:'',was:{status:'ok',sig:'abc1'}};c.checks[b.id]={status:'ok',note:'',sig:'<b>'};const r=sanitizeCase(JSON.parse(JSON.stringify(c)));return [r.checks[a.id].was,r.checks[b.id].sig===checkSig(r,b)]})()",[{status:'ok',sig:'abc1'},true]));
test('개정일 경계: 경과조치 항목은 확인해야 하고 종합 의견은 선택',()=>{run("c.period='90'");assert.ok(run("blockers(c).length")>0);assert.ok(run("checklist(c).some(a=>a.title.includes('경과조치'))"));run("for(const a of checklist(c))c.checks[a.id]={status:'ok',note:''}");assert.equal(run('c.notes'),'');equalExpr('blockers(c)',[]);assert.match(run('resultBody(c)'),/의견 \(선택\)[^]*보완할 사항 없음|보완할 사항 없음[^]*의견 \(선택\)/)});
const PEN=(d,v,g,x='')=>"({...makeCase('enforce'),disposition:'"+d+"',violation:'"+v+"',degree:'"+g+"'"+(x?','+x:'')+"})";
test('처분: 종류·위반·차수를 고르면 금액·강도가 나옴',()=>{for(const [d,v,g,t] of [['행정처분','a1','1','경고 또는 사용정지 15일'],['행정처분','a4','2','사용정지 90일'],['행정처분','a9','3','허가취소'],['과태료','f2','2','과태료 400만원'],['과태료','f3','3','과태료 500만원'],['벌칙','c34-3-1','','3년 이하 징역 또는 3천만원 이하 벌금']])assert.equal(run("penaltyResult("+PEN(d,v,g)+").text"),t);
 assert.equal(run("penaltyResult("+PEN('과태료','a1','1')+")"),null);assert.match(run("penaltyBox("+PEN('행정처분','a5','3')+")"),/허가취소/)});
test('처분 체크리스트: 청문·과징금·이의제기는 해당할 때만',()=>{const L=(d,v,g,x)=>run("checklist("+PEN(d,v,g,x)+").map(v=>v.title+' '+v.hint).join('\\n')");
 assert.match(L('행정처분','a5','3'),/청문 대상\(허가취소\)/);assert.match(L('행정처분','a5','1'),/청문 대상 아님/);assert.doesNotMatch(L('행정처분','a5','3'),/과징금/);
 assert.match(L('행정처분','a1','1',"facility:'10',manualRatio:'250'"),/1일 400,000원 × 15일 = 6,000,000원/);assert.match(L('행정처분','a4','2',"facility:'3',manualRatio:'5000'"),/1일 600,000원 × 90일 = 54,000,000원/);
 assert.match(L('과태료','f2','1'),/250만원 → 125만원/);assert.match(L('과태료','f2','1'),/60일 이내에 이의제기/);assert.match(L('벌칙','c33-1',''),/5천만원 이하 벌금/);assert.doesNotMatch(L('벌칙','c36-2',''),/청문|의견제출/)});
test('처분: 모든 위반·차수 화면과 체크리스트 생성, 종전 선택값 이어받기',()=>{run("for(const v of VIOLATIONS)for(const g of ['','1','2','3','4']){const c={...makeCase('enforce'),basis:'2027-03-01',disposition:v.kind,violation:v.k,degree:g};const h=basic(c,T('enforce'))+checklist(c).map(x=>x.title+x.hint).join();if(/undefined|NaN|null/.test(h))throw Error(v.k+g+h.match(/.{20}(undefined|NaN|null).{20}/))}");
 equalExpr("[...new Set(VIOLATIONS.flatMap(v=>v.also).filter(k=>!violation(k)))]",[]);
 equalExpr("['제조소등 설치허가 취소','사용정지·기타 행정처분','과태료','형사벌·수사의뢰','미정'].map(d=>sanitizeCase({...makeCase('enforce'),disposition:d}).disposition)",['행정처분','행정처분','과태료','벌칙','']);
 equalExpr("(c=>[c.violation,c.degree])(sanitizeCase({...makeCase('enforce'),disposition:'과태료',violation:'f4',degree:'2'}))",['f4','2'])});
test('처분 업무 진행 순서: 종류별 순서와 시정명령',()=>{const S=(d,v,g,x)=>JSON.parse(run("JSON.stringify(checklist("+PEN(d,v,g,x)+").map(v=>v.title))"));
 // 처분 흐름도와 단계 이름·담당이 같아야 한다(내부 결재는 설명까지).
 const W=JSON.parse(run("JSON.stringify(workFlows('enforce','2026-12-31'))")),F=(id,b)=>{const x=W.find(x=>x.id===id);return (b===undefined?x.n:x.b[b][1]).map(n=>[n[1]==='내부 결재'?'내부 결재: '+n[2]:n[1],n[3]||''])},Q=(d,v,g)=>JSON.parse(run("JSON.stringify(checklist("+PEN(d,v,g)+").map(v=>[v.title,v.who]))"));
 const pre=[['위반 확인',''],['처분 기준 적용','']];
 for(const v of JSON.parse(run("JSON.stringify(VIOLATIONS.map(v=>[v.k,v.kind,v.step,v.g]))")))for(const g of v[1]==='행정처분'||v[1]==='과태료'?v[2].map((_,i)=>String(i+1)):['']){
  const want=v[1]==='시정명령'?F('order'):v[1]==='과태료'?F('fine'):v[1]==='벌칙'?F('crime'):[...pre,...F('stop',/취소/.test(v[2][g-1])?1:0)];
  const got=JSON.parse(run("JSON.stringify(checklist({..."+PEN(v[1],v[0],g)+",basis:'2027-03-01'}).map(v=>[v.title,v.who]))"));assert.deepEqual(got,want,v[0]+' '+g);
 }
 assert.deepEqual(Q('과징금','a4','1'),F('surcharge'));
 assert.deepEqual(JSON.parse(run("JSON.stringify(PENALTY_KINDS.map(x=>x[0]))")),['행정처분','과징금','시정명령','과태료','벌칙']);
 for(const [k,x] of [[0,'stop'],[1,'surcharge'],[2,'order'],[3,'fine'],[4,'crime']])assert.deepEqual([W.find(y=>y.id===x).t,W.find(y=>y.id===x).g],JSON.parse(run("JSON.stringify(PENALTY_KINDS["+k+"].slice(1,3))")));assert.deepEqual(W.map(x=>x.id),['all','stop','surcharge','order','fine','crime']);
 const X=(v,g,x)=>run("penaltyBox("+PEN('과징금',v,g,x)+")");assert.match(X('a4','2',"facility:'3',manualRatio:'5000'"),/과징금 54,000,000원/);assert.match(X('a4','3'),/과징금 대상 아님/);assert.match(X('a4','1'),/2억원 이하 과징금/);assert.ok(run("violationsFor({disposition:'과징금',basis:'2026-12-31'}).every(v=>v.g===G1)"));
 equalExpr("(c=>[c.disposition,c.violation,c.degree])(sanitizeCase({...makeCase('enforce'),disposition:'과징금',violation:'a4',degree:'2'}))",['과징금','a4','2']);
 const h=run("checklist("+PEN('시정명령','m1','',"due:'2026-12-30'")+").map(v=>v.hint).join('\\n')");assert.match(h,/1,500만원 이하 벌금\(위험물관리법 제36조제5호\)/);assert.match(h,/사용정지 30일/);assert.match(h,/2027\. 1\. 6\.까지 확인/);
 equalExpr("['2026-12-30','2026-12-18','2027-02-04'].map(orderCheckDate)",['2027-01-06','2026-12-24','2027-02-13'])});
test('처분 진행 순서: 화면은 번호 순서와 완료 단추만, 종전 메모 보존',()=>{const h=run("checkBody("+PEN('과태료','f4','2')+")");assert.equal((h.match(/class="flownum"/g)||[]).length,9);assert.doesNotMatch(h,/보완 필요|추가 확인|해당 없음|미확인/);
 equalExpr("sanitizeCase({...makeCase('enforce'),checks:{'task:zzz':{status:'ok',note:'옛 메모'}}}).legacyReview.map(x=>x.note)",['옛 메모'])});
test('처분 결과 기록의 근거는 처리규정 제9조',()=>{for(const [d,v,g] of [['행정처분','a5','3'],['과태료','f4','2'],['시정명령','m1',''],['벌칙','c36-2','']]){const l=JSON.parse(run("JSON.stringify(checklist("+PEN(d,v,g)+").map(v=>[v.hint,v.ref]))")).filter(x=>x[0].includes('소방민원정보시스템'));assert.equal(l.length,1);assert.match(l[0][1],/P:제9조/)}
 assert.match(run("refs('P:제13조')"),/<button[^>]+data-action="law-text"[^>]+data-part="제13조"/);assert.match(run("refs('L:제12조제1호')"),/data-law="L" data-part="제12조제1호"/);assert.match(run("lawTextHTML('L','제12조제1호')"),/href="https:\/\/www\.law\.go\.kr\/법령\/위험물안전관리법\/제12조"/);assert.match(run("refs('R:별표 2')"),/<button[^>]+data-law="R" data-part="별표 2"/);assert.equal((run("refs('P:제13조;P:제13조')").match(/<button/g)||[]).length,1)});
test('준용 별표는 수치가 필요한 항목에만 추가',()=>{const l=JSON.parse(run("JSON.stringify(checklist({...makeCase('install'),facility:'13',samePlace:'yes',materials:[{mid:'31',d:'200',q:'4000',confirm:true}]}).map(v=>[v.title,v.ref]))"));for(const [t,r] of l)if(/별표 1[78]/.test(r))assert.doesNotMatch(r,/별표 4(?!\d)/,t);assert.ok(l.some(([,r])=>/별표 16 Ⅰ제1호;R:별표 4 Ⅰ/.test(r)))});
test('선택창: 줄이 어긋나는 optgroup 미사용',()=>{for(const f of fs.readdirSync(path.join(root,'src')))assert.doesNotMatch(fs.readFileSync(path.join(root,'src',f),'utf8'),/<optgroup/)});
const MIX=(fa,ms,x="{}",t='install')=>"({...makeCase('"+t+"'),facility:'"+fa+"',samePlace:'yes',materials:"+JSON.stringify(ms.map(([mid,d,q,mix])=>({mid:String(mid),d:String(d),q:String(q),confirm:true,...(mix?{mix}:{})})))+",..."+x+"})";
test('혼합 보관: 55개 품목 전체 조합을 별표 18 Ⅲ 제2·3호와 대조',()=>{
 // 앱 코드와 따로 만든 기준표: [유별, 품목 번호, 성상]
 const items=[];for(let n=1;n<=55;n++){const g=n<=10?1:n<=18?2:n<=29?3:n<=39?4:n<=50?5:6;const ks=[4,10].includes(n)?['yes','no']:n===29?['p','al','n']:n===50?['yes','no']:g===4?['n','al','o']:[''];for(const k of ks)items.push({n,g,k})}
 const P=x=>x.n===23||x.n===29&&x.k==='p',A=x=>x.n===21||x.n===22||x.n===29&&x.k==='al',O5=x=>x.n===40||x.n===50&&x.k==='yes';
 const want=(a,b,fa)=>{if(a.g===b.g)return a.g===3&&P(a)!==P(b)?'no':'same';if(!['2','8'].includes(fa))return 'no';const [x,y]=a.g<b.g?[a,b]:[b,a];
  return x.g===1&&y.g===5&&x.k!=='yes'||x.g===1&&y.g===6||x.g===1&&P(y)||x.g===2&&y.g===4&&x.n===18||A(x)&&y.g===4&&y.k==='al'||x.g===4&&x.k==='o'&&O5(y)?'gap':'no'};
 const got=JSON.parse(run("JSON.stringify("+JSON.stringify(items)+".map((a,i,l)=>['2','3','8'].map(fa=>l.map(b=>mixPair({no:a.n,g:a.g,k:a.k},{no:b.n,g:b.g,k:b.k},fa).s))))"));let n=0;
 items.forEach((a,i)=>['2','3','8'].forEach((fa,j)=>items.forEach((b,m)=>{assert.equal(got[i][j][m],want(a,b,fa),JSON.stringify([a,b,fa]));n++})));assert.ok(n>10000)});
test('혼합 보관: 나누는 장소 수와 탱크 간격',()=>{const R=(...a)=>JSON.parse(run("(R=>JSON.stringify(R&&{h:R.head,r:R.rooms.map(l=>l.map(x=>x.no)),e:R.extra.map(x=>x.join(': '))}))(mixResult("+MIX(...a)+"))"));
 let x=R('2',[[6,300,3000],[51,300,3000]]);assert.equal(x.h,'1m 이상 떼어 함께 저장 가능');assert.equal(x.r.length,1);
 x=R('2',[[6,300,3000],[51,300,3000],[31,200,4000],[40,10,455],[23,20,900],[19,10,50]]);assert.equal(x.r.length,5);assert.ok(x.e.some(t=>/황린 45배.*5구역 이상.*0\.3m/.test(t)));
 assert.equal(R('2',[[4,50,100],[40,10,50]]).h,'성상을 선택하세요');assert.equal(R('2',[[4,50,100,'yes'],[40,10,50]]).h,'2곳으로 나눠 저장');
 assert.match(R('5',[[31,200,4000],[34,1000,80000]]).e[0],/0\.5m 이상\(용량 합계 100배 이하\)/);assert.match(R('5',[[31,200,4000],[34,1000,80001]]).e[0],/1m 이상\(용량 합계 100배 초과\)/);
 assert.match(R('3',[[31,200,500000],[34,1000,100000]]).e[0],/4m 이상/);assert.match(R('3',[[51,300,1000000],[53,300,3000]]).e[0],/1\.67m 이상/);
 assert.match(R('8',[[6,300,3000],[51,300,3000]]).e[0],/질산염류.*IMDG/);assert.equal(R('1',[[6,300,3000],[31,200,3000]]).h,'1m 기준 적용 대상 아님');assert.equal(run("mixResult("+MIX('2',[[6,300,3000]])+")"),null);
 assert.equal(run("mixResult({..."+MIX('2',[[6,300,3000],[51,300,3000]])+",samePlace:'no'})"),null)});
test('체크리스트: 모든 업무·시설·품목 조합에서 설명이 빠진 항목이 없음',()=>{
 const bad=JSON.parse(run(`(()=>{const s=new Set;for(const basis of ['2026-12-24','2027-01-20','2027-03-01'])for(const t of TASKS)for(const fa of ['',...FACILITIES.map(x=>x.id)])for(const [extension,start] of [['',''],['yes','2027-01-10'],['no','2027-03-05']])for(const m of [[],...MATERIALS.filter((x,i)=>!start||i%9===0).map(x=>[x])])for(const k of m.length?[3,3e6]:[1]){const c={...makeCase(t.id),basis,facility:fa,extension,start,period:start?'90':'',samePlace:'yes',materials:m.map(x=>({mid:x.id,d:String(x.options[0]),q:String(x.options[0]*k),confirm:true}))};checklist(c).forEach(a=>{if(!a.hint||/undefined|null|NaN|\\.\\./.test(a.hint))s.add(t.id+'|'+fa+'|'+a.title+'|'+a.hint)})}return JSON.stringify([...s])})()`));
 assert.deepEqual(bad,[])});
test('혼재 항목: 맨 위에 결론부터, 판정하지 못하면 이유 표시, 기존 기록 유지',()=>{
 const first=(...a)=>JSON.parse(run("JSON.stringify((x=>[x.title,x.hint,x.id])(checklist("+MIX(...a)+")[0]))")),two=[[13,100,1000],[31,200,4000]],a=first('2',two);
 assert.equal(a[0],'위험물 혼재 가능 여부와 이격거리');assert.match(a[1],/^함께 저장 금지\n2곳으로 나눠 저장/);assert.match(first('2',[[18,1000,1000],[31,200,4000]])[1],/^1m 이상 떼어 함께 저장 가능/);
 assert.match(first('2',[...two,[18,1000,1000]])[1],/^함께 저장할 수 없는 조합 있음/);assert.match(first('2',two,"{samePlace:'no'}")[1],/^다른 장소에 따로 보관/);assert.match(first('',two)[1],/^시설 유형을 선택/);
 assert.equal(a[2],run("criterionKey('task',I('함께 보관하는 위험물의 이격거리','R:별표 18','I'))"));assert.notEqual(first('2',[[31,200,4000],[34,1000,4000]],"{samePlace:'no'}")[0],a[0])});
test('임시저장 준용 기준: 조례가 정한 공지·경계표시·소화기는 빼고 안내로 모음',()=>{
 for(const fa of ['2','3','4','7','8'])for(const b of ['2026-12-27','2027-03-01']){const q=MIX(fa,[[34,1000,20000],[18,1000,10000]],"{basis:'"+b+"'}",'temporary'),l=JSON.parse(run("JSON.stringify(checklist("+q+").filter(v=>v.gid==='facility').map(v=>[v.title,v.hint]))"));
  assert.ok(l.length>3);for(const [t,h] of l){assert.doesNotMatch(t,/보유공지|저장구역의 경계표시/);assert.doesNotMatch(h,/수동식소화기|자동차용소화기|조례의 임시 장소 공지/)}
  assert.match(run("checkBody("+q+")"),/보유공지·경계표시·소화기는 조례를 적용합니다/)}
 assert.match(run("checklist("+MIX('8',[[34,1000,20000]])+").map(v=>v.title).join()"),/보유공지/);assert.doesNotMatch(run("checkBody("+MIX('8',[[34,1000,20000]])+")"),/조례를 적용합니다/);
 assert.match(run("checklist("+MIX('8',[[34,1000,20000]])+").find(v=>v.title.startsWith('보호대상과의 안전거리')).hint"),/주거 10m/)});
test('결과 화면: 모든 업무에서 핵심이 올바르고 남은 항목을 빠짐없이 표시',()=>{
 const bad=JSON.parse(run(`(()=>{const s=[];for(const basis of ['2026-12-27','2027-03-01'])for(const t of TASKS)for(const fa of ['',...FACILITIES.map(x=>x.id)])for(const m of [[],[['31','200','4000']],[['13','100','1000'],['31','200','400000']],[['4','50','100'],['40','10','50']]])for(const st of ['none','ok','fix']){const c={...makeCase(t.id),basis,facility:fa,samePlace:'yes',start:'2027-01-05',period:'90',materials:m.map(([mid,d,q])=>({mid,d,q,confirm:true}))},L=checklist(c);if(st!=='none')L.forEach((a,i)=>c.checks[a.id]={status:i%3?'ok':st,note:''});const h=resultBody(c),k=caseKeys(c),n=(h.match(/data-action="check-go"/g)||[]).length,p=progress(c),w=t.id+'|'+fa+'|'+m.length+'|'+st;
  const left=resultLeft(c).list.length;if(n!==left)s.push(w+' 남은 항목 '+n+'/'+(p.total-p.done));if(/undefined|\\bnull\\b|NaN|\\[object/.test(h))s.push(w+' 값 오류');if(k.some(([,v])=>!v.trim()||/선택하면/.test(v)))s.push(w+' '+JSON.stringify(k));if(/finish"[^>]*disabled/.test(h)!==blockers(c).length>0)s.push(w+' 완료 버튼')}return JSON.stringify(s.slice(0,12))})()`));assert.deepEqual(bad,[])});
test('소량위험물: 조례 기준의 모든 호가 체크리스트에 있음(준용 조항 제외)',()=>{
 assert.deepEqual(JSON.parse(run(`(()=>{const o=[];const rg=s=>s.split('·').flatMap(x=>{const [a,b]=x.split('~').map(Number);return Array.from({length:(b||a)-a+1},(_,i)=>a+i)});
for(const [K,basis,arts] of [['O','2026-12-28',[2,3,4,5,6,7,8,9,10]],['N','2027-03-01',[2,3,4,5,6,7,8,9]]]){const got=new Set();
 for(const [pl] of MINOR_PLACES)for(const [mid,d,q] of [['34','1000','500'],['39','10000','5000'],['19','10','4'],['23','20','10']]){const c={...makeCase('minor'),basis,minorPlace:pl,minorBuilt:'new',minorWork:MINOR_WORKS.map(x=>x[0]).join(','),samePlace:'yes',materials:[{mid,d,q,confirm:true},...(mid==='19'?[{mid:'18',d:'1000',q:'10',confirm:true}]:[])]};
  for(const a of checklist(c).slice(1))for(const v of a.ref.split(';'))if(v[0]===K)for(const m of v.matchAll(/(.)제(\\d+)조(?:제([\\d·~]+)항)?(?:제([\\d·~]+)호)?/g)){for(const h of m[3]?rg(m[3]):['*'])for(const n of m[4]?rg(m[4]):['*'])got.add(m[2]+'/'+h+'/'+n)}}
 for(const a of arts){let h='*';for(const l of LAW_TEXT[K]['제'+a+'조'].split('\\n').slice(1)){const c='①②③④⑤'.indexOf(l[0]);if(c>=0)h=c+1;const m=l.match(/^(\\d+)\\. (.*)/);if(m&&!['/'+h+'/'+m[1],'/'+h+'/*','/*/*'].some(s=>got.has(a+s)))o.push(K+' 제'+a+'조 '+(h==='*'?'':h+'항 ')+m[1]+'호: '+m[2].slice(0,70))}}}
return JSON.stringify(o.map(x=>x.split(':')[0]))})()`)),['O 제10조 2호','N 제9조 2호'])});
test('소화기: 별표 17 적응성 표와 칸 수 일치, 품목별 종류·개수',()=>{
 const x=JSON.parse(require('fs').readFileSync(__dirname+'/law_snapshots/'+require('fs').readdirSync(__dirname+'/law_snapshots').find(f=>f.startsWith('R-')),'utf8'))['별표 17'].x,row=a=>{const i=x.indexOf(a,x.indexOf('소화설비의적응성'));return x.slice(i+a.length).match(/^○*/)[0].length},n=k=>run("Object.values(EXT_FIT).filter(a=>a.includes('"+k+"')).length");
 // 앱은 건축물·전기설비 칸을 빼고 유별 10칸만 쓴다
 for(const [k,a,skip] of [['water','봉상수(棒狀水)소화기',1],['foam','포소화기',1],['load','무상강화액소화기',2],['abc','인산염류소화기',2],['bc','탄산수소염류소화기',1],['co2','이산화탄소소화기',1],['halo','할로젠화합물소화기',1]])assert.equal(row(a)-skip,n(k),a);
 assert.match(x,/마른모래\(삽1개포함\)50ℓ0\.5팽창질석또는팽창진주암\(삽1개포함\)160ℓ1\.0/);assert.equal(3/0.5*50,300);assert.equal(3/1*160,480);
 const e=(ids,c=1)=>run("extinguisher("+JSON.stringify(ids.map(mid=>({mid:String(mid)})))+","+c+",true)");
 assert.match(e([34]),/소화기 1개 이상\n제4류: 분말\(ABC\)/);assert.match(e([34]),/B5/);assert.match(e([19]),/물·포·ABC분말은 맞지 않음/);assert.match(e([19]),/300L/);assert.match(e([19,34]),/모두에 맞는 소화기: 분말\(탄산수소염류\)\n물·포·ABC분말은 맞지 않음/);assert.match(e([19,40]),/각각 설치/);assert.match(e([],2),/2개 이상\. 품목을 입력/);assert.doesNotMatch(e([18,34]),/\n제4류:/);assert.match(e([4]),/그 밖의 제1류/);assert.doesNotMatch(e([4]),/각각 설치/);
 const T=JSON.parse(run("JSON.stringify(checklist({...makeCase('temporary'),basis:'2027-03-01',facility:'8',start:'2027-03-01',period:'90',samePlace:'yes',materials:[{mid:'34',d:'1000',q:'200000',confirm:true}]}).filter(a=>a.gid==='task').map(a=>[a.title,a.ref,a.hint]))"));assert.match(T.find(x=>x[0].includes('적응성 있는 소화기'))[1],/^N:제10조제3항제5호;/);assert.match(T.find(x=>x[0].includes('적응성 있는 소화기'))[2],/2개 이상\n제4류/);assert.ok(T.every(x=>!/N:제10조(;|$)/.test(x[1])))});
test('개정 조례 부칙: 시행 전 승인·신청은 종전 조례, 앱 안에서 해당 조 강조',()=>{
 assert.match(run("lawTextHTML('N','부칙 제3조')"),/<div class="hit"><p class="[^"]*">제3조\(임시 저장·취급 승인에 관한 경과조치\)/);assert.match(run("refs('N:부칙')"),/data-action="law-text"/);
 assert.match(run("checklist({...makeCase('temporary'),basis:'2026-12-27',facility:'8',start:'2026-12-28',period:'90'}).find(a=>a.title.includes('경과조치')).hint"),/승인기간이 끝날 때까지 종전 조례 적용/)});
test('보관 기준표: 전체 품목 판정과 같은 결과',()=>{
 const got=JSON.parse(run("JSON.stringify(['2','8','3'].map(fa=>{const o={};for(let a=1;a<=6;a++)for(let b=a+1;b<=6;b++){const l=g=>MATERIALS.filter(m=>m.group==='제'+g+'류').flatMap(m=>{const n=Number(m.id);return ([4,10].includes(n)||n===50?['yes','no']:n===29?['p','al','n']:g===4?['n','al','o']:['']).map(k=>({no:n,g,k}))}),s=new Set(l(a).flatMap(x=>l(b).map(y=>mixPair(x,y,fa).s)));o[a+'-'+b]=s.has('gap')?s.has('no')?'if':'ok':'no'}return o}))"));
 ['2','8','3'].forEach((fa,i)=>{const h=run("keepTable("+MIX(fa,[])+")"),rows=[...h.matchAll(/<th scope="row"[^>]*>(\d)류<\/th>(.*?)<\/tr>/g)];assert.equal(rows.length,6);
  for(const [,a,r] of rows)[...r.matchAll(/<td class="(\w+)/g)].forEach((m,j)=>{const b=j+1;if(+a!==b)assert.equal(m[1],got[i][Math.min(a,b)+'-'+Math.max(a,b)],fa+' '+a+'-'+b)})});
 assert.doesNotMatch(run("mixPanel("+MIX('2',[[6,300,3000],[51,300,3000]])+")"),/보관 기준표/)});
test('운반 혼재: 유별 조합, 차량 수, 10분의 1 이하 제외',()=>{const R=ms=>JSON.parse(run("(R=>JSON.stringify({h:R.head,c:R.cars.map(l=>l.map(x=>x.g)),off:R.off.map(x=>x.no),p:R.pairs.map(p=>p.a+'-'+p.b+(p.ok?'O':'X'))}))(moveResult("+MIX('',ms)+"))"));
 assert.deepEqual(R([[6,300,''],[51,300,'']]),{h:'함께 실을 수 있음',c:[[1,6]],off:[],p:['1-6O']});let x=R([[6,300,3000],[31,200,4000],[51,300,3000],[13,100,1000]]);assert.equal(x.h,'차량 2대로 나눠 운반');assert.deepEqual(x.c.map(l=>l.sort().join('')).sort(),['16','24']);
 assert.deepEqual(R([[6,300,30],[31,200,4000]]),{h:'함께 실을 수 있음',c:[[4]],off:[6],p:[]});assert.equal(R([[6,300,30.1],[31,200,4000]]).h,'차량 2대로 나눠 운반');assert.deepEqual(R([[6,300,30],[31,200,4000],[51,300,'']]).off,[6]);assert.equal(R([[2,50,100],[6,300,300]]).h,'함께 실을 수 있음');assert.equal(R([[11,100,100],[19,10,100],[40,10,100]]).c.length,2);
 assert.doesNotMatch(run("moveHTML("+MIX('',[[6,300,''],[31,200,'']])+")"),/undefined|NaN|null/)});
test('혼합 보관: 체크리스트에는 해당할 때만, 업무별로, 답 저장·복원',()=>{const n=(...a)=>run("checklist("+MIX(...a)+").filter(v=>v.title==='위험물 혼재 가능 여부와 이격거리').length"),two=[[6,300,3000],[51,300,3000]];
 for(const t of ['install','change','complete','quantity','inspection'])assert.equal(n('2',two,'{}',t),1,t);assert.equal(n('2',two,"{basis:'2026-12-27'}",'temporary'),1);assert.equal(n('2',two,'{}','manager'),0);assert.equal(n('2',[[6,300,3000]]),0);
 equalExpr("(a=>[...new Set(a)].length)(["+MIX('2',two)+","+MIX('2',[[6,300,3000],[31,200,3000]])+"].map(c=>mixCheck(c)[0].title+mixCheck(c)[0].ref))",1);
 equalExpr("sanitizeCase("+MIX('2',[[4,50,100,'no'],[40,10,50]])+").materials.map(m=>m.mix||'')",['no','']);assert.doesNotMatch(run("calcBody("+MIX('2',two,'{}','manager')+",true)"),/mixResult/)});
test('시설 단계: 검토 업무에 필요한 내용만',()=>{const W=(t,fa,q='100000')=>run("integratedWorkspace({...makeCase('"+t+"'),facility:'"+fa+"',samePlace:'yes',materials:[{mid:'34',d:'1000',q:'"+q+"',confirm:true}]},true)");
 const ch=W('change','10');for(const w of ['시설별 법정의무','위험물안전관리자 선임','정기점검','시설 운영·허가 구분','지하 매설 취급탱크','관련 업무'])assert.ok(!ch.includes(w),w);assert.match(ch,/탱크를 바꾸면 대상/);assert.match(ch,/이 조건의 설치·구조 기준/);
 assert.match(W('change','1','1000000'),/기술검토/);assert.doesNotMatch(W('change','1'),/기술원 기술검토/);assert.match(W('prevention','2','1000'),/비대상/);assert.match(W('inspection','10'),/시설별 법정의무/);
 assert.match(run("integratedWorkspace({...blankCalc(),facility:'10'},false)"),/시설별 법정의무/)});
test('백업 roundtrip 및 미지원 업무·버전 차단',()=>{equalExpr("parseBackup({format:'hazmat-workspace',version:VERSION,cases:[c]}).cases.length",1);assert.throws(()=>run("parseBackup({format:'hazmat-workspace',version:'bad',cases:[]})"));assert.throws(()=>run("parseBackup({format:'hazmat-workspace',version:VERSION,cases:[{task:'invalid'}]})"))});
test('백업 100건 제한 및 100품목 제한',()=>{assert.throws(()=>run("parseBackup({format:'hazmat-workspace',version:VERSION,cases:Array(101).fill(c)})"));assert.throws(()=>run("sanitizeCase({...c,materials:Array(101).fill({})})"))});
test('엑셀 파일: 수식으로 시작하는 글도 글자로 저장',()=>{const x=run("xlsxCell('=1+1<b>','A1')");assert.match(x,/t="inlineStr"/);assert.match(x,/=1\+1&lt;b&gt;/);assert.doesNotMatch(x,/<f>/)});
test('HTML 특수문자 이스케이프',()=>equalExpr("esc('<script>')",'&lt;script&gt;'));
test('각 업무 4단계 마크업 생성 오류 없음 (전 업무)',()=>{run("for(const t of TASKS){let x=makeCase(t.id);x.facility=t.facility?'2':'';state.cases=[x];state.active=x.id;for(let j=0;j<=3;j++){state.step=j;state.view='case';render();if(!document.querySelector('#workbody').innerHTML.trim())throw Error(t.id+' '+j)}}")});
for(const v of ['home','tasks','cases','calc','facility','tools','guide','sources','report'])test('화면 마크업 생성: '+v,()=>{run("state.view='"+v+"';render()");assert.ok(node('#main').innerHTML.includes('<h1>')||node('#main').innerHTML.includes('<article'))});
test('전문 계산기 4개 탭 마크업 생성',()=>run("state.view='tools';for(const tab of ['ratio','temp','deadline','processing']){state.tools=tab;render();if(!document.querySelector('#main').innerHTML.includes('class=\"workspace'))throw Error(tab)}"));
test('완료 결과 보고서, TXT, 엑셀 생성',()=>{assert.match(run("txtReport(c)"),/임시저장/);assert.match(run("new TextDecoder().decode(caseXlsx(c))"),/검토 항목/);assert.match(run("report(c)"),/세부 검토 항목/)});
test('외부 코드·외부 CSS 의존 없음, 네트워크 차단 CSP',()=>{const html=fs.readFileSync(path.join(root,fs.readdirSync(root).find(f=>/^위험물어봐_V.*\.html$/.test(f.normalize('NFC')))),'utf8');assert.match(html,/connect-src 'self' https:\/\/gurifire\.github\.io https:\/\/orbit-f48fe-default-rtdb\.asia-southeast1\.firebasedatabase\.app\/_orbit\.json;/);assert.doesNotMatch(html,/<script[^>]+src=|<link[^>]+href="(?!data:)/i);{const a=fs.readFileSync(path.join(root,'src','app.js'),'utf8');assert.equal((a.match(/\bfetch\(/g)||[]).length,1);assert.doesNotMatch(a,/XMLHttpRequest|WebSocket|sendBeacon|method:/)}});
test('용도폐지 14일 / 초일 불산입 12.23→1.6',()=>equalExpr("filingCalc('2','2026-12-23').date",'2027-01-06'));
test('00시부터 기간 시작이면 초일 산입',()=>equalExpr("filingCalc('2','2026-12-23',true).date",'2027-01-05'));
test('말일 성탄절·토·일 연속 순연',()=>equalExpr("filingCalc('2','2026-12-11').date",'2026-12-28'));
test('중간 휴일은 신고기한에 포함',()=>equalExpr("filingCalc('2','2026-12-22').date",'2027-01-05'));
test('사전신고 법정 역산일과 권장 접수일 구분',()=>equalExpr("[filingCalc('0','2026-12-28').base,filingCalc('0','2026-12-28').date]",['2026-12-27','2026-12-24']));
test('추가 임시공휴일 및 연속 순연',()=>equalExpr("filingCalc('2','2026-12-11',false,'2026-12-28').date",'2026-12-29'));
test('미검증 연도 처리 차단',()=>assert.match(run("filingCalc('2','2028-12-22').error"),/밖의 공휴일/));
test('추가 휴일 잘못된 형식 차단',()=>assert.match(run("filingCalc('2','2026-12-23',false,'2026-02-30').error"),/형식/));
test('즉시 민원 점심시간 제외 10:00→14:00',()=>equalExpr("processingCalc('2026-12-23T10:00',0).time",'14:00'));
test('즉시 민원 금요일 및 성탄/주말 이월',()=>equalExpr("[processingCalc('2026-12-24T17:00',0).date,processingCalc('2026-12-24T17:00',0).time]",['2026-12-28','11:00']));
test('5일 민원 40시간 및 공휴일 제외',()=>equalExpr("[processingCalc('2026-12-23T10:00',5).date,processingCalc('2026-12-23T10:00',5).time]",['2026-12-31','10:00']));
test('6일 이상 초일 포함 및 공휴일 제외',()=>equalExpr("processingCalc('2026-12-23T10:00',6).date",'2026-12-31'));
test('6일 이상 휴일 접수 첫 근무일부터 계산',()=>equalExpr("processingCalc('2026-12-25T10:00',6).date",'2027-01-05'));
test('설 연휴 2027.2.6~9 및 시간 이월',()=>equalExpr("[processingCalc('2027-02-05T17:00',0).date,processingCalc('2027-02-05T17:00',0).time]",['2027-02-10','11:00']));
test('2027 노동절·제헌절 대체공휴일 반영',()=>equalExpr("[HOLIDAYS['2027-05-03'],HOLIDAYS['2027-07-19']]",['대체공휴일','대체공휴일']));
test('공식 확인한 추가 제외시간 적용',()=>equalExpr("processingCalc('2026-12-23T09:00',0,'',{adjust:1}).time",'14:00'));
test('공식 처리기간 유형/조건',()=>equalExpr("['installNormal','installTech','changeNormal','changeTech','closure','quantity','succession','pause','manager','prevention','periodicChange'].map(id=>PROCESS.find(p=>p.id===id).days)",[5,3,4,3,5,1,0,3,0,5,5]));
test('실제검사기간 + 가산일',()=>equalExpr("procedureDays(PROCESS.find(p=>p.id==='tankLong'),'','2')",12));
test('미확인 정기점검 처리 기간 근거 없이 자동 계산 안 함',()=>assert.match(run("processResult({procId:'periodic',manualDays:'5',receipt:'2026-12-23T09:00'}).error"),/공식 근거/));
test('직접 확인 기간 근거 입력 후 계산',()=>equalExpr("processResult({procId:'periodic',manualDays:'5',manualRef:'관서 편람 확인',receipt:'2026-12-23T09:00'}).date",'2026-12-30'));
test('정식 접수일시 유효성',()=>assert.match(run("processingCalc('2026-12-23T25:00',3).error"),/일시/));
test('조문 분리와 정확한 조 단위 링크',()=>{equalExpr("refParts('제12·33~35조')",['제12조','제33조','제34조','제35조']);assert.match(run("lawLink('L','제30조')"),/위험물안전관리법\/제30조$/);assert.match(run("lawLink('E','제21조')"),/시행령\/제21조$/);assert.notEqual(run("lawLink('R','별표 4')"),run("LAW.R.url"));assert.match(run("lawLink('O','제11조')"),/ordinSeq=1914049/);assert.match(run("lawLink('N','제10조')"),/자치법규\/경기도위험물안전관리조례$/) });
test('접수 24:00은 다음 날 0시와 같은 처리기한',()=>{for(const id of ['closure','temporary','install'])for(const [d,n] of [['2026-12-29','2026-12-30'],['2026-12-31','2027-01-01'],['2027-01-08','2027-01-09']]){const R=x=>run("(r=>[r.date,r.time,r.error||''].join())(processResult({procId:'"+id+"',receipt:'"+x+"'}))");assert.equal(R(d+'T24:00'),R(n+'T00:00'))}
 for(const [v,ok] of [['2026-12-31T24:00',true],['2026-12-31T00:00',true],['2026-12-31T24:05',false],['2026-12-31T25:00',false]])assert.equal(run("validReceipt('"+v+"')"),ok)});
test('용기 × 개수: 정확한 합계, 빈칸이면 비움, 저장본 복원',()=>{
 for(const [p,q] of [[[['20','200']],'4000'],[[['20','200'],['0.7','30']],'4021'],[[['0.1','3']],'0.3'],[[['20','']],''],[[['','5']],''],[[['20','1.5']],''],[[['20','200'],['','']],'']])assert.equal(run('packQty('+JSON.stringify(p)+')'),q);
 const R=z=>JSON.parse(run('JSON.stringify(packsOf('+JSON.stringify(z)+'))'));
 assert.deepEqual(R({q:'4000',packs:[['20','200']]}),{packs:[['20','200']]});for(const z of [{q:'4000'},{q:'5',packs:[['20','200']]},{q:'4000',packs:'x'},{q:'4000',packs:[['20']]}])assert.deepEqual(R(z),{});
 assert.equal(run("packText({q:'4000',packs:[['20','200']]},'L')"),'20 L × 200개')});
test('신고와 처리기한 별도 저장 및 표시',()=>{run("var cl=makeCase('closure');cl.eventDate='2026-12-23';cl.receipt='2026-12-23T09:00'");equalExpr("[deadlineFor(cl),processDate(cl,'closure')]",['2027-01-06','2026-12-30 18:00']);assert.match(run("basic(cl,T('closure'))"),/폐지일부터 14일 이내/);assert.match(run("basic(cl,T('closure'))"),/유기 · 5일/);assert.match(run("txtReport(cl)"),/민원 처리기한: 2026-12-30 18:00/)});
test('V1.0 백업 마이그레이션',()=>equalExpr("parseBackup({format:'hazmat-workspace',version:'1.0.0',cases:[cl]}).cases[0].receipt",'2026-12-23T09:00'));
// V1.3 conditional duty and context regression suite.
run("var p2=MATERIALS.find(x=>x.name==='제2석유류 비수용성액체');var oc=(q,extra={})=>({...makeCase('inspection'),facility:'3',samePlace:'yes',materials:[{mid:p2.id,q:String(q),d:'1000'}],...extra});var two=(q,x)=>{const c=oc(q,x);return {...c,materials:[...c.materials,{mid:m2.id,q:'10',d:'200'}]}};var st=(c,k)=>dutyStatus(c,k);var e=(c)=>eligibleEvents(c);");
test('옥외탱크 30,000L, 제2석유류 30배: 정기점검·정기검사 모두 비대상',()=>equalExpr("[st(oc(30000),'periodic'),st(oc(30000),'regular'),st(oc(30000),'prevention')]",['no','no','no']));
test('옥외탱크 30,000L, 품명·배수 미확인: 정기점검 보류, 정기검사 비대상',()=>equalExpr("[st({...oc(30000),materials:[],liquid:'30000'},'periodic'),st({...oc(30000),materials:[],liquid:'30000'},'regular')]",['unknown','no']));
test('30,000L 옥외탱크 200배: 정기점검 대상·정기검사 비대상',()=>equalExpr("[st({...oc(30000),materials:[],manualRatio:'200',liquid:'30000'},'periodic'),st({...oc(30000),materials:[],manualRatio:'200',liquid:'30000'},'regular')]",['yes','no']));
test('3백만L 제2석유류 3000배: 예방규정·정기점검·정기검사·평가대상',()=>equalExpr("['prevention','periodic','regular','evaluation'].map(k=>st(oc(3000000),k))",['yes','yes','yes','yes']));
test('옥외탱크 예방규정 200배 경계',()=>equalExpr("[st(oc(199999),'prevention'),st(oc(200000),'prevention')]",['no','yes']));
test('옥외탱크 정기검사 500,000L 경계',()=>equalExpr("[st(oc(499999),'regular'),st(oc(500000),'regular')]",['no','yes']));
test('시설 유형별 예방규정 기준 10/150/100배 경계',()=>equalExpr("[['1',10],['2',150],['8',100]].flatMap(([f,n])=>[st({...oc(1),facility:f,materials:[],manualRatio:String(n-1)},'prevention'),st({...oc(1),facility:f,materials:[],manualRatio:String(n)},'prevention')])",['no','yes','no','yes','no','yes']));
test('암반 및 이송 예방규정, 이동 및 지하탱크 정기점검',()=>equalExpr("[st({facility:'9'},'prevention'),st({facility:'12'},'prevention'),st({facility:'7'},'periodic'),st({facility:'5'},'periodic')]",['yes','yes','yes','yes']));
test('주유취급소 지하매설 취급탱크 조건',()=>equalExpr("['yes','no',''].map(buried=>st({facility:'10',buried},'periodic'))",['yes','no','unknown']));
test('일반취급소 제4류 50배/취급형태 예외',()=>equalExpr("[st({...oc(50000),facility:'13',gen:'burner',buried:'no'},'prevention'),st({...oc(50001),facility:'13',gen:'burner',buried:'no'},'prevention'),st({...oc(50000),facility:'13',gen:'',buried:'no'},'prevention')]",['no','yes','unknown']));
test('자체소방대 사업소 적격 제4류 합산 3000배',()=>equalExpr("[st({...oc(1),facility:'1',siteIV:'2999'},'brigade'),st({...oc(1),facility:'1',siteIV:'3000'},'brigade')]",['no','yes']));
test('이동탱크 안전관리자 제외 및 운송자 교육',()=>equalExpr("[st({facility:'7'},'manager'),st({facility:'7'},'education'),st({facility:'7'},'transport')]",['no','yes','yes']));
test('신구대비표: 종전·개정 조례의 모든 줄이 빠짐없이 들어감',()=>{const r=JSON.parse(run(`(()=>{const miss=[],used={O:{},N:{}};for(const [a,s] of Object.entries(ORD_PAIRS))for(const x of s.split('\\n')){const p=x.split('|');[['N',p[0]],['O',p[1]]].forEach(([k,v])=>{if(!v)return;const [n,g]=v.split(':'),[i,j]=g.split('-').map(Number),key=n==='99'?'부칙':'제'+n+'조';for(let q=i;q<=(j??i);q++){if(!LAW_TEXT[k][key].split('\\n')[q])miss.push('없음 '+v);(used[k][key]||=new Set).add(q)}})}for(const k of ['O','N'])for(const [a,t] of Object.entries(LAW_TEXT[k]))t.split('\\n').forEach((l,i)=>{if(!used[k][a]?.has(i))miss.push(k+a+' '+i+' '+l.slice(0,30))});return JSON.stringify(miss)})()`));assert.deepEqual(r,[])});
test('신구대비표: 바뀐 표시를 합치면 원문 그대로, 달라졌다고 적은 줄에는 실제 차이가 있음',()=>{const r=JSON.parse(run("JSON.stringify(ordinanceCompare().groups.flatMap(g=>g.rows).flatMap(x=>{const [a,b]=rowRuns(x),j=q=>q?q.map(t=>t[0]).join(''):null,out=[];if(x.o&&j(a)!==x.o.text||x.n&&j(b)!==x.n.text)out.push('글자 '+(x.n||x.o).at);if(x.kind==='mod'&&![...a,...b].some(t=>t[1]))out.push('차이 없음 '+x.n.at);if(x.kind==='same'&&[...a,...b].some(t=>t[1]))out.push('같은데 표시 '+x.n.at);return out}))"));assert.deepEqual(r,[])});
test('신구대비표: 법령 개정 자료로 자동 생성, 개정 전 글이 없으면 앱 조문 사용',()=>{const r=JSON.parse(run("(()=>{const s=LAW_DATA,o=LAW_TEXT.L['제6조'];LAW_DATA={...s,changes:[{law:'L',part:'제6조',title:'허가',ef:dayAdd(TODAY(),30),no:'1',kind:'hold',keys:[],old:'',new:o.replace('1일 전','3일 전')+'\\n④ 새 항',gone:false},{law:'R',part:'별표 4',title:'제조소',ef:dayAdd(TODAY(),30),no:'1',kind:'hold',keys:[],old:'',new:''}]};const t=lawCompares();LAW_DATA=s;return JSON.stringify([t[0].groups[0].rows.filter(x=>x.kind!=='same').map(x=>[x.kind,x.n.at]),t[1].rest.length,t.length])})()"));assert.equal(r[2],2);assert.equal(r[1],1);assert.deepEqual(r[0].map(x=>x[0]),['mod','new']);assert.equal(r[0][1][1],'제6조제4항')});
test('품목이 하나면 보관 장소를 묻지 않고 바로 배수 계산, 둘이면 물음',()=>{equalExpr("fmt(dutyRatio(oc(20000,{samePlace:''})).total)",'20');assert.doesNotMatch(run("calcBody(oc(1,{samePlace:''}),true)"),/samePlace|보관 장소/);assert.match(run("calcBody(two(1,{samePlace:''}),true)"),/어디에 보관[\s\S]*samePlace/);equalExpr("ratio(two(1,{samePlace:''})).ok",false)});
test('서로 다른 장소 합산 금지, 배수 기반 의무 판단 보류',()=>equalExpr("[st(two(3000000,{samePlace:'no'}),'periodic'),dutyRatio(two(3000000,{samePlace:'no'})).total===null]",['unknown',true]));
test('비대상 정기점검 기한 목록 제외 및 기존 입력 적용 차단',()=>equalExpr("[e({...oc(30000),task:'inspection'}).includes('6'),deadlineFor({...oc(30000),task:'inspection',eventType:'6',eventDate:'2026-12-23'}),e({...oc(3000000),task:'inspection'}).includes('6')]",[false,'',true]));
test('미확인 정기점검 기한 목록 제외',()=>equalExpr("e({...oc(30000),materials:[],liquid:'30000'}).includes('6')",false));
test('정기검사 시기 변경승인과 정기점검 결과접수 구분',()=>equalExpr("caseProcessOptions({...oc(1),task:'periodic',materials:[],manualRatio:'10',liquid:'500000'}).map(x=>x.id)",['periodicChange']));
test('정기점검 비대상 체크리스트에 점검일 제출 항목 제거',()=>equalExpr("checklist({...oc(30000),task:'periodic'}).some(a=>a.title.includes('30일 이내 결과 제출'))",false));
test('정기점검 대상 검사 체크리스트에 법정 의무 추가',()=>equalExpr("checklist(oc(3000000)).some(a=>a.title.includes('정기점검 기록'))",true));
test('현장점검: 13개 시설 모두 서류·현장 항목이 있고 제목 중복·빈 기준 없음',()=>{
 const bad=JSON.parse(run(`(()=>{const s=[];for(const basis of ['2026-12-28','2027-03-01'])for(const fa of ['',...FACILITIES.map(x=>x.id)])for(const m of [[],[['34','1000','20000']],[['31','200','40000'],['18','1000','5000']],[['51','300','30000']],[['4','50','100']]]){const c={...makeCase('inspection'),basis,facility:fa,samePlace:'yes',materials:m.map(([mid,d,q])=>({mid,d,q,confirm:true}))},L=allItems(c),w=fa+'|'+m.length+'|';
  if(!L.some(a=>a.stage===0)||!L.some(a=>a.stage===1))s.push(w+'단계 없음');if(fa&&L.filter(a=>a.stage===1).length<14)s.push(w+'현장 항목 부족 '+L.length);if(new Set(L.map(a=>a.id)).size!==L.length)s.push(w+'중복');
  for(const a of L){if(!a.hint||/undefined|NaN|null/.test(a.hint))s.push(w+a.title+' 기준 없음');if(!a.ref)s.push(w+a.title+' 근거 없음');if(a.ms&&(!a.ms.n||!a.ms.u||a.ms.min===undefined&&a.ms.max===undefined))s.push(w+a.title+' 실측')}}return JSON.stringify([...new Set(s)].slice(0,20))})()`));assert.deepEqual(bad,[])});
test('현장점검 대상: 무허가는 위반 확인 항목만, 허가 불필요 시설은 허가 서류 제외, 정해진 구조는 표시할 때만 집계',()=>{
 const T1=(x)=>JSON.parse(run('JSON.stringify(checklist({...makeCase("inspection"),facility:"1",materials:[{mid:"34",d:"1000",q:"60000",confirm:true}],'+x+'}).map(a=>a.title))'));
 const ill=T1("facility:'',permitMode:'none'"),ex=T1("permitMode:'exempt'"),ok=T1("permitMode:'permitted'");
 assert.ok(ill.includes('허가 없이 설치한 시설')&&!ill.includes('적용할 벌칙')&&ill.includes('실제 품명과 수량')&&!ill.some(t=>/변경신고|안전관리자|보유공지/.test(t)));assert.ok(ex.includes('허가 제외 요건')&&!ex.some(t=>/지위승계|허가 도면|허가 없이 바꾼 곳/.test(t)));
 assert.ok(ok.includes('허가 없이 바꾼 곳')&&ok.includes('보유공지')&&!ok.includes('지하층')&&!ok.includes('검사 전 이력 확인'));
 equalExpr("(()=>{const c={...makeCase('inspection'),facility:'1'},n=checklist(c).length,d=siteItems(c).find(a=>a.title==='지하층');c.checks[d.id]={status:'fix',note:'지하실 있음'};const r=sanitizeCase(JSON.parse(JSON.stringify(c)));return [checklist(c).length-n,r.checks[d.id].note,progress(c).fix]})()",[1,'지하실 있음',1]);
 equalExpr("(()=>{const c={...makeCase('inspection'),permitMode:'none'},s=sanitizeCase(JSON.parse(JSON.stringify(c))),i=makeCase('install');copyDutyContext(c,i);return [s.permitMode,i.permitMode,blockers(c).some(x=>/유형을 선택/.test(x)),legalDuties({...c,facility:'1'}).length,DEEP_TITLES.size===[...DEEP_TITLES].filter(t=>Object.values(SITE_ITEMS).flat().some(r=>r[1]===t)).length]})()",['none','permitted',false,0,true]);
 assert.doesNotMatch(run("integratedWorkspace({...makeCase('inspection'),facility:'1'},true)"),/관련 업무/);assert.match(run("basic(makeCase('inspection'),T('inspection'))"),/무엇을 점검하나요[\s\S]*무허가[\s\S]*소량위험물/)});
test('현장점검 처분: 위반 표시에 맞는 처분 연결, 지정수량 미만은 제외, 중요·세부기준 구분이 별표 18 원문과 같음',()=>{
 const S=(x,t)=>JSON.parse(run(`(()=>{const c={...makeCase('inspection'),materials:[{mid:'34',d:'1000',q:'60000',confirm:true}],${x}};for(const a of siteItems(c))if(${JSON.stringify(t)}.includes(a.title))c.checks[a.id]={status:'fix',note:''};const s=sanctions(c);return JSON.stringify([s.list.map(z=>z.V.k),s.free])})()`));
 assert.deepEqual(S("permitMode:'none'",['실제 품명과 수량']),[['m7','c34-3-1'],[]]);assert.deepEqual(S("permitMode:'none'",['실제 품명과 수량','허가 없이 설치한 시설'])[0],['m7','c34-3-1','c34-2-1']);
 assert.deepEqual(S("permitMode:'none',materials:[{mid:'34',d:'1000',q:'500',confirm:true}]",['실제 품명과 수량'])[0],[]);
 assert.deepEqual(S("facility:'2'",['보유공지'])[0],['m1']);assert.deepEqual(S("facility:'2'",['허가 없이 바꾼 곳'])[0],['a1','c36-2']);assert.deepEqual(S("facility:'2'",['용기를 쌓은 높이'])[0],['m2','f2']);for(const [t,k] of [['안전관리자 선임',['a5','c36-6']],['안전관리자 선임신고',['f7']],['정기점검 기록 보존',['f10']],['정기점검 결과 제출',['f11']],['정기점검 실시',['a7','c35-4']],['고정주유설비로 직접 주유',['m2','c36-1']],['주유할 때 원동기 정지',['m2','f2']]])assert.deepEqual(S("facility:'10',buried:'yes'",[t]),[k,[]],t);
 assert.deepEqual(S("facility:'2'",['저장 온도'])[0],['m2','c36-1']);assert.deepEqual(S("facility:'7'",['누설·손상'])[0],['m3','f2']);assert.deepEqual(S("facility:'2'",['지난 위반과 사고']),[[],['지난 위반과 사고']]);
 const bad=JSON.parse(run(`(()=>{const s=new Set(),T=new Set();for(const fa of FACILITIES.map(x=>x.id))for(const pm of ['permitted','none','exempt']){const c={...makeCase('inspection'),facility:pm==='none'?'':fa,permitMode:pm,samePlace:'yes',buried:'yes',liquid:'2000000',siteIV:'9000000',materials:[{mid:'31',d:'200',q:'900000000',confirm:true},{mid:'18',d:'1000',q:'5000',confirm:true}]};for(const a of siteItems(c)){T.add(a.title);const ks=sanctionKeys(c,a).split(' ').filter(Boolean);for(const k of ks)if(!violation(k))s.add('없는 처분 '+k);if(a.fact&&ks.length)s.add('사실 확인 항목 '+a.title);if(pm==='none'&&!a.fact&&!ks.length)s.add('처분 없음 '+a.title);
  if(pm!=='permitted'||!/별표 18/.test(a.ref))continue;const h=a.ref.split(';').filter(r=>/별표 18/.test(r)).map(r=>annexHTML('R',r.slice(2)).split('class="hit"').slice(1).join('').split('</article>')[0]).join('');const hit=[...a.ref.split(';').filter(r=>/별표 18/.test(r))].map(r=>[...annexHTML('R',r.slice(2)).matchAll(/<(\\w+)[^>]*class="[^"]*hit[^"]*"[^>]*>([\\s\\S]*?)<\\/\\1>/g)].map(y=>y[2]).join('')).join('');
  const major=/중요기준/.test(hit),want=ks.includes('c36-1');if(!hit)s.add('원문 못 찾음 '+a.title);if(major!==want&&!/^(주차 위치|탱크에 주입할 때|주입할 때|셀프 주유 감시|주유할 때)/.test(a.title))s.add('중요·세부 다름 '+a.title)}}for(const t of [...Object.keys(SANCTION),...Object.keys(SANCTION_ILLEGAL)])if(!T.has(t))s.add('쓰이지 않는 제목 '+t);return JSON.stringify([...s])})()`));assert.deepEqual(bad,[])});
test('소량위험물 현장점검: 소량위험물 검토와 같은 조례 기준을 쓰고, 단계·구역이 정해지며 지정수량 이상이면 멈춤',()=>{
 const bad=JSON.parse(run(`(()=>{const s=[];for(const basis of ['2026-12-28','2027-03-01'])for(const [pl] of MINOR_PLACES)for(const bu of ['old','new'])for(const [mid,d,q] of [['34','1000','500'],['34','1000','100'],['39','10000','5000'],['19','10','4'],['34','1000','5000']]){const c={...makeCase('inspection'),permitMode:'minor',basis,minorPlace:pl,minorBuilt:bu,minorWork:MINOR_WORKS.map(x=>x[0]).join(','),materials:[{mid,d,q,confirm:true}]},L=checklist(c),R=checklist({...c,task:'minor'}).filter(a=>!a.title.startsWith('소량위험물 해당')),w=[basis,pl,bu,mid,q].join('|')+' ';
  if(q==='5000'&&d==='1000'){if(L.length!==3)s.push(w+'이상인데 조례 항목 표시');if(!blockers(c).some(x=>/지정수량 이상/.test(x)))s.push(w+'안내 없음');continue}
  for(const a of R)if(!L.some(b=>b.id===a.id&&b.hint===a.hint&&b.ref===a.ref))s.push(w+a.title+' 빠짐');for(const a of L)if(!a.group||!a.hint||!a.ref||![0,1].includes(a.stage))s.push(w+a.title);if(new Set(L.map(a=>a.id)).size!==L.length)s.push(w+'중복')}return JSON.stringify([...new Set(s)].slice(0,20))})()`));assert.deepEqual(bad,[]);
 equalExpr("(()=>{const c={...makeCase('inspection'),permitMode:'minor',minorPlace:'in',materials:[{mid:'34',d:'1000',q:'500',confirm:true}]},a=siteItems(c).find(x=>x.title==='용기 쌓는 높이');c.checks[a.id]={status:'fix',note:'',value:'5'};const r=sanitizeCase(JSON.parse(JSON.stringify(c))),e=makeCase('enforce');copyDutyContext(c,e);return [r.permitMode,r.checks[a.id].value,e.permitMode,nextSteps(c).some(x=>x[0].includes('시정보완 명령')),nextSteps({...c,basis:'2027-03-01',minorBuilt:'new',checks:{[siteItems({...c,basis:'2027-03-01',minorBuilt:'new'}).find(x=>x.title==='용기 쌓는 높이').id]:{status:'fix',note:''}}}).some(x=>/처분 요청.*과태료/.test(x[0]))]})()",['minor','5','permitted',true,true])});
test('현장점검: 실측 판정(경계값·범위·미만·잘못된 입력)',()=>{
 const m=(s,v)=>JSON.parse(run('JSON.stringify(measure('+s+','+JSON.stringify(v)+'))'));
 assert.equal(m("{u:'m',min:5}",'5').ok,true);assert.match(m("{u:'m',min:5}",'4').text,/1m 부족/);assert.match(m("{u:'m',min:5}",'4.7').text,/0\.3m 부족/);assert.equal(m("{u:'m',max:6,under:true}",'6').ok,false);assert.equal(m("{u:'m',max:6}",'6').ok,true);assert.equal(m("{u:'m',min:.5,max:3}",'3.1').ok,false);assert.equal(m("{u:'m',min:5}",'넓음').ok,null);assert.equal(m("{u:'m',min:5}",''),null)});
test('현장점검: 옛 검사 기록은 옛 항목으로 유지, 새 기록은 실측값까지 유지',()=>{
 const r=JSON.parse(run(`(()=>{const c={...makeCase('inspection'),facility:'1'};c.inspectV=1;const L=checklist(c);c.checks[L[1].id]={status:'fix',note:'옛 메모'};const raw=JSON.parse(JSON.stringify(c));delete raw.inspectV;const o=sanitizeCase(raw);
  const n={...makeCase('inspection'),facility:'1',samePlace:'yes',materials:[{mid:'34',d:'1000',q:'20000',confirm:true}]},g=checklist(n).find(a=>a.title==='보유공지');n.checks[g.id]={status:'fix',note:'문 앞',value:'4'};const n2=sanitizeCase(JSON.parse(JSON.stringify(n)));
  return JSON.stringify([isSite(o),Object.values(o.checks),checklist(o)[1].title,isSite(n2),n2.checks[g.id],reportRows(n2).find(x=>x.a.title==='보유공지').memo])})()`));
 assert.equal(r[0],false);assert.equal(r[1][0].note,'옛 메모');assert.match(r[2],/허가대장/);assert.equal(r[3],true);assert.deepEqual(r[4],{status:'fix',note:'문 앞',value:'4'});assert.equal(r[5],'실측 4m. 문 앞')});
test('별표 근거: 적어 둔 위치(Ⅱ제1호나목 등)가 모두 별표 원문에 있음',()=>{
 const bad=JSON.parse(run(`(()=>{const s=new Set(),go=r=>{for(const v of String(r).split(';')){const [k,...q]=v.split(':');for(const p of refParts(q.join(':')))if(/^별표/.test(p)&&annexHas(k,p)&&/[ⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩ호목]/.test(p.replace(/^별표/,''))){const h=annexHTML(k,p),w=annexSpot(p);if(!h.includes(' data-hs'))s.add(k+':'+p);for(const n of w.ho)if(!annexHTML(k,'별표 '+p.match(/\\d+/)[0]+' '+w.sec+'제'+n+'호').includes(' data-hs'))s.add(p+' '+n+'호');for(const m of w.mok)if(!annexHTML(k,p.replace(/[가-하](·[가-하])*목$/,m+'목')).includes(' data-hs'))s.add(p+' '+m)}}};
  for(const t of TASKS)for(const f of FACILITIES)for(const q of ['20000','900000']){const c={...makeCase(t.id),basis:'2026-12-28',start:'2026-12-28',period:'90',facility:f.id,samePlace:'yes',materials:[{mid:'31',d:'200',q,confirm:true},{mid:'34',d:'1000',q,confirm:true}]};checklist(c).forEach(a=>go(a.ref))}for(const l of Object.values(SITE_ITEMS))for(const a of l)go(hintOf(a[2],{over:()=>false,row:()=>''}));return JSON.stringify([...s])})()`));assert.deepEqual(bad,[])});
test('검사 검토에 시설·수량·배수·기준일 복사',()=>{run("var x=oc(3000000,{liquid:'3000000',siteIV:'500000',basis:'2026-12-23'}), y=makeCase('inspection');copyDutyContext(x,y)");equalExpr("[y.facility,y.liquid,y.siteIV,y.materials[0].q,y.basis,st(y,'periodic')]",['3','3000000','500000','3000000','2026-12-23','yes'])});
test('시설 조건: 옥외탱크만 액체 L 입력, 매설 유무는 제조소·주유·일반',()=>{assert.match(run("dutyFields(oc(30000),true)"),/탱크 1기 저장용량/);assert.doesNotMatch(run("dutyFields(oc(30000),true)"),/지하 매설 취급탱크 여부/);assert.match(run("dutyFields({...oc(30000),facility:'10'},true)"),/지하 매설 취급탱크 여부/);assert.doesNotMatch(run("dutyFields({...oc(30000),facility:'10'},true)"),/탱크 1기 저장용량/);});
test('통합 6개 메뉴: 시설·처분 중복 메뉴 제거',()=>equalExpr("NAV.map(x=>x[0])",['home','tasks','calc','case','tools','sources']));
test('동일장소 확인 배지 동적 표시',()=>{assert.match(run("calcBody(two(1,{samePlace:'no'}),false)"),/다른 장소 보관</);assert.doesNotMatch(run("calcBody(two(1,{samePlace:'no'}),false)"),/같은 장소 보관</)});
test('임시승인 다섯 시설 서로 다른 기술 체크리스트 및 정확한 별표 링크',()=>{equalExpr("['2','3','4','7','8'].map(facility=>facilityItems({...c,facility})[0].ref.includes('별표 '+f(facility).annex))",[true,true,true,true,true]);assert.match(run("checkBody({...c,facility:'3'})"),/type="checkbox"/);assert.match(decodeURIComponent(run("lawLink('R','별표 6')")),/시행규칙,별표6\)$/)});
test('임시시설 유형 변경 시 다른 기술항목',()=>{assert.match(run("facilityItems({...c,facility:'3'}).map(x=>x.title).join('|')"),/방유제/);assert.doesNotMatch(run("facilityItems({...c,facility:'8'}).map(x=>x.title).join('|')"),/방유제/)});
test('법정대상 입력과 판정 결과가 독립 계산 화면에 함께 표시',()=>{run("state.active=null;state.standalone={...oc(3000000),id:'standalone'};state.view='calc';render()");assert.match(node('#main').innerHTML,/정기점검 및 결과 제출/);assert.match(node('#main').innerHTML,/정기검사/);assert.match(node('#main').innerHTML,/지정수량 배수/)});
test('기존 V1.2 체크 위치키를 새 항목에 오적용하지 않음',()=>{run("var old={...c,checks:{'task-0':{status:'ok',note:'원래 기록'}}};var parsed=parseBackup({format:'hazmat-workspace',version:'1.2.0',cases:[old]}).cases[0]");equalExpr("Object.keys(parsed.checks).length",0)});
test('기술검토: 제조소·일반취급소 1000배 및 옥외탱크 50만L',()=>equalExpr("[st({...oc(1),facility:'1',materials:[],manualRatio:'999'},'technology'),st({...oc(1),facility:'1',materials:[],manualRatio:'1000'},'technology'),st(oc(500000),'technology')]",['no','yes','yes']));
test('탱크 기초·지반 및 용접부 100만L 경계',()=>equalExpr("[st(oc(999999),'tankGround'),st(oc(1000000),'tankGround')]",['no','yes']));
test('대상에서 비대상으로 바뀌면 저장된 정기점검 기한 무효화',()=>{run("var z=oc(3000000,{eventType:'6',eventDate:'2026-12-23'});z.materials[0].q='30000';syncTiming(z)");equalExpr("[z.eventType,z.eventDate,deadlineFor(z)]",['','',''])});
test('임시저장 검토에서 소방검사로 넘길 때 허가시설로 오인하지 않음',()=>{run("var tt=makeCase('temporary');tt.facility='2';var ti=makeCase('inspection');copyDutyContext(tt,ti)");equalExpr("[ti.permitMode,legalDuties(ti).map(x=>x.id)]",['temp',['tempManager','tempPeriod','tempStorage']])});
test('기술기준 통합: 허가시설은 설치·구조 기준 한 곳, 임시저장은 준용 목록 유지',()=>{equalExpr("technicalPanel(oc(30000))",'');for(let n=1;n<14;n++)assert.equal((run("needsBlock({...makeCase('install'),facility:'"+n+"'})").match(/함께 볼 위치·구조 기준/g)||[]).length,1);assert.match(run("technicalPanel({...oc(30000),facility:'8',permitMode:'temp'})"),/별표 11/)});
test('법령 창: 모든 조문·별표의 글이 저장된 원문과 한 글자도 다르지 않음',()=>{
 const un=s=>s.replace(/<[^>]+>/g,'').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,'&').replace(/[\s]/g,'');
 const R=JSON.parse(run("JSON.stringify(lfBuild().filter(r=>!r.form).map(r=>{const at=r.p.startsWith('별표')?lawHits(r,lawWhere(r.k,r.p,'',{fac:'1',mats:[]})):null;return [r.k+r.p,r.text,lfReader(r.k,r.p,[],at),LAW_TEXT[r.k]?.[r.p]?(lawTextHTML(r.k,r.p)):'']}))"));
 assert.ok(R.length>300);
 for(const [id,text,...hs] of R){const want=un(text.split('\n').slice(1).map(l=>l[0]==='▦'?JSON.parse(l.slice(1)).g.join('').replace(/[\u2500-\u257f]/g,''):l[0]==='⊞'?JSON.parse(l.slice(1)).map(r=>r.map(c=>c[0]).join('')).join(''):l.replace(/^\(표\) /,'')).join('').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'));
  for(const h of hs.filter(Boolean)){const got=un(h.slice(h.indexOf('id="lawScroll"'))).replace(/▪/g,'');assert.ok(got.replace(/▪/g,'').includes(want.replace(/▪/g,'')),id)}}
});
test('별표 위치 찾기: 부·호·목, 시설, 비고 번호 구분',()=>{
 const W=(k,part,near,x)=>JSON.parse(run("(()=>{const r=lfBuild().find(r=>r.k==='"+k+"'&&r.p===lawPart('"+part+"')),L=r.text.split('\\n').slice(1),h=lawHits(r,lawWhere('"+k+"','"+part+"','"+near+"',{mats:[],...("+(x||'{}')+")}));return JSON.stringify([...h.hit].sort((a,b)=>a[0]-b[0]).map(([i,v])=>v===true?L[i]:L[i][0]==='▦'?gridOf(L[i]).s.filter(c=>v.has(c[0])).map(c=>c[4]).join(' '):[...v].map(n=>JSON.parse(L[i].slice(1))[n].map(c=>c[0]).join(' ')).join(' ')))})()"));
 assert.match(W('R','별표 17 Ⅰ제3호','')[0],/^3\. 소화난이도등급Ⅲ/);assert.match(W('R','별표 17 Ⅰ제4호','')[0],/^4\. 소화설비의 적응성/);
 for(const [m,w] of [['마','옥내소화전'],['바','옥외소화전'],['사','스프링클러'],['아','물분무'],['자','포소화'],['차','불활성가스'],['파','대형'],['하','소형']])assert.ok(W('R','별표 17 Ⅰ제5호'+m+'목','')[0].startsWith(m+'. '+w),m);
 assert.match(W('R','별표 17 Ⅱ제1호','',"{fac:'2'}").join(),/옥내저장소/);assert.match(W('R','별표 1의2','',"{fac:'3'}").join(),/옥외탱크저장소/);
 assert.ok(W('E','별표 6','',"{fac:'2'}").every(x=>/옥내저장소|제4류/.test(x)));
 // 비고와 다른 시설만 말하는 줄은 칠하지 않는다. 이송취급소는 비고만, 시설을 모르면 제목만 표시한다.
 assert.doesNotMatch(W('R','별표 17 Ⅱ제1호','',"{fac:'1'}").join(),/이송취급소/);assert.deepEqual(W('R','별표 17 Ⅱ제1호','',"{fac:'12'}"),['비고: 이송취급소에 설치하는 경보설비는 별표 15 Ⅳ 제14호에 따른다.']);
 assert.deepEqual(W('R','별표 17 Ⅱ제1호',''),['1. 제조소등별로 설치해야 하는 경보설비의 종류']);assert.ok(W('R','별표 17 Ⅰ제1호','',"{fac:'1'}").some(x=>/일반취급소로 사용되는/.test(x)));
 for(const [t,re] of [['temporary',/임시저장/],['install',/설치허가/],['complete',/완공검사/],['succession',/지위승계/]]){const h=W('R','별표 25','',"{task:'"+t+"'}");assert.equal(h.length,1,t);assert.match(h[0],re)}
 const VS=JSON.parse(run("JSON.stringify(VIOLATIONS.filter(v=>v.no&&v.kind!=='벌칙').map(v=>[v.k,v.kind,v.no]))"));assert.ok(VS.length>20);
 for(const [id,kind,no] of VS){const h=W(kind==='과태료'?'E':'R',kind==='과태료'?'별표 9':'별표 2','',"{V:violation('"+id+"')}");assert.ok(h.length&&h[0].startsWith(kind==='과태료'?no+'. ':'('+no+')'),id+' '+h[0])}
});
test('기준·서식: 다른 시설 이야기와 상세 설명이 섞이지 않음',()=>{for(let n=1;n<14;n++){const h=run("flowView('"+n+"')");assert.doesNotMatch(h,/검토 시작/);if(n!==7)assert.doesNotMatch(h,/이동탱크저장소/)}assert.doesNotMatch(run("standardGuideView('7')"),/1\. 맞는 소화설비 찾기|호스접속구까지 25m/);const c=run("standardGuideView('0')");for(const k of ['1. 맞는 소화설비 찾기','저장·취급하는 위험물','위험물이 아닌 곳','2. 필요한 수량 계산','3. 설비별 설치방법'])assert.ok(c.includes(k));assert.doesNotMatch(c,/undefined|NaN|[\^]/)});
test('검토함: 연 검토가 있으면 이어서 하기, 없으면 숨김',()=>{run("var kc=state.cases,ka=state.active;state.cases=[];state.active=null;go('cases')");assert.doesNotMatch(node('#main').innerHTML,/이어서 하기/);run("newCase('install');go('cases')");assert.match(node('#main').innerHTML,/이어서 하기/);run("state.cases=kc;state.active=ka")});
test('동일 연계 업무 중복 제거 및 정기점검·정기검사 통합 버튼',()=>{let a=JSON.parse(JSON.stringify(run("routeTasks(oc(3000000))")));assert.equal(a.length,new Set(a.map(x=>x.id)).size);assert.equal(a.filter(x=>x.id==='periodic').length,1);assert.ok(a.find(x=>x.id==='periodic').reasons.length>=2);});
test('수량 갱신에 필요한 법정대상 및 업무 후보 연동',()=>{equalExpr("[routeTasks(oc(30000)).some(x=>x.id==='periodic'),routeTasks(oc(3000000)).some(x=>x.id==='periodic')]",[false,true]);});
test('독립 계산에서 기존 활성 검토 기록 변경 방지',()=>{run("state.cases=[oc(30000)];state.active=state.cases[0].id;state.standalone={...oc(3000000),id:'standalone'};state.view='calc'");equalExpr("calcContext().id",'standalone');equalExpr("active().materials[0].q",'30000');run("state.view='case'");equalExpr("calcContext().materials[0].q",'30000')});
test('건별 검토 시설·위험물 단계에는 유일한 합산 및 법정대상 패널',()=>{run("state.step=1;state.view='case';render()");let x=node('#main').innerHTML;assert.equal((x.match(/id="dutyResult"/g)||[]).length,1);assert.equal((x.match(/id="ratioResult"/g)||[]).length,1);assert.equal((x.match(/data-field="facility"/g)||[]).length,1);assert.equal(run('active().task'),'inspection');assert.doesNotMatch(x,/id="caseTiming"/);for(const k of ['periodic','install'])assert.equal((run("integratedWorkspace({...makeCase('"+k+"'),facility:'3'},true)").match(/id="caseTiming"/g)||[]).length,1);});
test('법정대상 및 시설 조건은 기본정보에서 중복하지 않음',()=>{let html=run("basic(oc(30000),T('inspection'))");assert.doesNotMatch(html,/data-field="facility"|id="dutyResult"/);});
test('행정처분 종전 상세 근거 및 업무 단계 보존',()=>{let html=run("basic(makeCase('enforce'),T('enforce'))");assert.match(html,/처분 종류별 법령 원문/);assert.match(html,/과징금/);assert.match(html,/청문/);});
test('V1.3 백업의 안정 키 검토 상태 그대로 복원',()=>{run("var v13=oc(30000),aa=checklist(v13)[0];v13.checks[aa.id]={status:'ok',note:'완료 메모'};var restored=parseBackup({format:'hazmat-workspace',version:'1.3.0',cases:[v13]}).cases[0]");equalExpr("[restored.checks[aa.id].status,restored.checks[aa.id].note]",['ok','완료 메모']);});
test('시설 미선택 및 수량 미확인 상태에서 확정 표시 금지',()=>{equalExpr("routeTasks({materials:[],samePlace:'unknown',facility:''}).length",0);});
test('독립 계산 수량과 허가 용량 자동값 구분',()=>{assert.match(run("dutyFields(oc(30000),true)"),/30,000 L/);assert.match(run("dutyFields({...oc(30000),liquid:'500000'},true)"),/500,000 L/);});
test('동일 장소 불일치로 합산 불가 시 단순 합산 결과에서 관련 업무 생성 안 함',()=>equalExpr("routeTasks({...two(3000000),samePlace:'no',facility:''}).length",0));
test('실제 수량 input 콜백: 합산·법정의무·용량·업무 카드 즉시 갱신',()=>{
 run("state.view='calc';state.standalone={...oc(30000),id:'standalone'}");
 const el={dataset:{mat:'q',i:'0'},value:'3000000',addEventListener(type,cb){assert.equal(type,'input');this.cb=cb}};
 const n=node('#main'),orig=n.querySelectorAll;n.querySelectorAll=sel=>sel==='[data-mat]'?[el]:[];
 try{run('bindMaterials(state.standalone)');el.cb();assert.match(node('#ratioResult').innerHTML,/3,000 배/);assert.match(node('#dutyBasis').innerHTML,/3,000배/);assert.match(node('#liquidHint').textContent,/3,000,000 L/);assert.match(node('#calcRoute').innerHTML,/data-id="periodic"/);el.value='30000';el.cb();assert.doesNotMatch(node('#calcRoute').innerHTML,/data-id="periodic"/);assert.match(node('#liquidHint').textContent,/30,000 L/);}finally{n.querySelectorAll=orig}
});
test('실제 건별 수량 input 콜백: 정기점검 비대상 전환 시 기한 목록·기존 날짜 갱신',()=>{
 run("var zz=oc(3000000,{eventType:'6',eventDate:'2026-12-23'});state.cases=[zz];state.active=zz.id;state.view='case';state.step=1");
 const el={dataset:{mat:'q',i:'0'},value:'30000',addEventListener(type,cb){this.cb=cb}};
 const n=node('#main'),orig=n.querySelectorAll;n.querySelectorAll=sel=>sel==='[data-mat]'?[el]:[];
 const timing=node('#caseTiming');timing.dataset={signature:run('timingSignature(zz)')};
 try{run('bindMaterials(zz)');el.cb();equalExpr("[zz.eventType,zz.eventDate]",['','']);assert.doesNotMatch(timing.innerHTML,/정기점검 실시일부터/);assert.doesNotMatch(timing.innerHTML,/value="6"/);assert.match(node('#liquidHint').textContent,/30,000 L/);}finally{n.querySelectorAll=orig}
});

const need=(i,m,x='{}')=>run("(()=>{const c={...makeCase('install'),facility:'"+i+"',samePlace:'yes',materials:"+JSON.stringify(m.map(([mid,d,q])=>({mid,d,q,confirm:true})))+",..."+x+"},n=facilityNeeds(c);return n?n.rows.map(r=>(r.open?'?':'')+r.k+': '+r.v).join('\\n')+'\\n*'+condMiss(c).join('\\n*'):''})()");
test('연계 업무: 설치허가·변경허가 둘 다, 임시저장·지정수량 미만은 제외',()=>{
 equalExpr("routeTasks(oc(3000000)).map(x=>x.id).slice(0,2)",['install','change']);
 equalExpr("['install','change'].map(id=>routeTasks(oc(3000000)).find(x=>x.id===id).reasons.some(r=>r.includes('기술검토')))",[true,true]);
 equalExpr("routeTasks({...oc(3000000),task:'install'}).map(x=>x.id).filter(x=>['install','change'].includes(x))",['change']);
 equalExpr("[routeTasks({...oc(3000000),permitMode:'temp'}),routeTasks(oc(100))].map(a=>a.some(x=>['install','change'].includes(x.id)))",[false,false])});
test('소량위험물: 배수 경계, 저장 방식별 항목, 종전·개정 조례와 부칙',()=>{
 const mk=(q,x={},m=[['34','1000']])=>JSON.stringify({basis:'2026-12-28',samePlace:'yes',minorPlace:'out',minorBuilt:'new',materials:m.map(([mid,d])=>({mid,d,q:String(q),confirm:true})),...x}),C=(...a)=>"({...makeCase('minor'),..."+mk(...a)+"})",L=(...a)=>JSON.parse(run("JSON.stringify(checklist("+C(...a)+").map(a=>[a.title,a.hint,a.ref]))")),h=(l,t)=>l.find(x=>x[0].includes(t))?.[1];
 equalExpr("["+[199,200,999,1000].map(q=>"minorLevel("+C(q)+")").join()+"]",['under','small','small','over']);
 const O={basis:'2026-12-28'},N={basis:'2027-03-01'},all='sell,equip,pipe,heat,spray,quench,wash,burner';
 assert.match(h(L(500,O),'공지'),/울타리 기능이 있는 경계표시와 폭 2m/);assert.doesNotMatch(h(L(500,N),'공지'),/울타리/);assert.match(h(L(5000,O,[['39','10000']]),'공지'),/^동식물유류: 폭 1m/);
 assert.equal(L(100,O).some(x=>/공지|표지|소화기구/.test(x[0])),false);assert.equal(L(1000,O).length,1);assert.equal(L(500,{...N,minorWork:all},[['39','10000']]).length,1);
 for(const [v,mm] of [[40,'1.0'],[41,'1.2'],[800,'2.3'],[2000,'2.6'],[2001,'3.2']])assert.match(h(L(500,{...N,minorPlace:'otank',minorTank:String(v)}),'두께'),new RegExp('두께 '+mm.replace('.','\\.')+'mm'));
 const o=L(500,{...N,minorPlace:'otank',minorBuilt:'old'});assert.ok(o.some(x=>x[2]==='N:부칙 제2조'));assert.match(o.find(x=>x[0]==='탱크 주위 공지')[2],/^O:제6조/);assert.match(o.find(x=>x[0]==='소화기구')[2],/^N:제3조/);
 assert.ok(L(1,{...N,minorPlace:'in'},[['19','10']]).some(x=>/마른모래/.test(x[1])));assert.equal(L(1,{...O,minorPlace:'in'},[['19','10']]).some(x=>/마른모래/.test(x[1])),false);
 for(const e of [O,N])for(const p of ['in','out','otank','itank','utank','mtank'])for(const b of ['old','new']){const l=L(500,{...e,minorPlace:p,minorBuilt:b,minorWork:all});assert.equal(new Set(l.map(x=>x[0])).size,l.length,p);for(const x of l)assert.ok(x[1]&&!/undefined|NaN/.test(x[1]),x[0]);if(e===O)assert.ok(l.every(x=>!/N:/.test(x[2])));else if(b==='new')assert.ok(l.every(x=>!/O:/.test(x[2])))}
 assert.deepEqual(JSON.parse(run("JSON.stringify(blockers("+C(500,{minorPlace:'',materials:[]})+").slice(0,2))")),['저장·취급 방식을 선택하세요.','품목·수량과 보관 장소를 입력하세요.']);
 run("var ms="+C(500,{minorPlace:'otank',minorTank:'800',minorWork:'pipe,burner'})+",mr=parseBackup({format:'hazmat-workspace',version:VERSION,cases:[ms]}).cases[0]");equalExpr("[mr.minorPlace,mr.minorTank,mr.minorWork,mr.minorBuilt]",['otank','800','pipe,burner','new']);
 const X=x=>JSON.parse(run("(x=>JSON.stringify([x.title,x.id,x.hint]))(checklist("+C(500,{minorWork:'etc',minorOther:x})+").find(a=>a.title.startsWith('기타 작업')))")),e1=X(''),e2=X('소분 <b>');assert.equal(e1[0],'기타 작업·설비');assert.equal(e2[0],'기타 작업·설비: 소분 <b>');assert.equal(e1[1],e2[1]);assert.match(e1[2],/특례/);assert.ok(L(100,{minorWork:'etc'}).some(x=>x[0]==='기타 작업·설비'&&!/특례/.test(x[1])&&!/제12조/.test(x[2])));assert.doesNotMatch(run("checkBody("+C(500,{minorWork:'etc',minorOther:'소분 <b>'})+")"),/소분 <b>/);equalExpr("parseBackup({format:'hazmat-workspace',version:VERSION,cases:["+C(500,{minorWork:'etc',minorOther:'소분'})+"]}).cases[0].minorOther",'소분');
 run("var mf="+C(500)+";checklist(mf).forEach(a=>mf.checks[a.id]={status:'ok',note:''})");equalExpr("[blockers(mf).length,nextSteps(mf).length]",[0,1]);run("mf.checks[checklist(mf)[1].id].status='fix'");assert.match(run("resultBody(mf)"),/시정보완 명령/);assert.match(run("resultBody(mf)"),/1차 50만원/);
 assert.ok(run("routeTasks({...oc(100),facility:''}).some(x=>x.id==='minor')"));assert.ok(!run("routeTasks(oc(3000000)).some(x=>x.id==='minor')"))});
test('기준·서식: 시설 13종 × 탭 렌더, 앱 판정과 기준값 일치',()=>{
 for(let i=0;i<14;i++)for(const v of ['flowView(i?String(i):"")','standardGuideView(String(i||1))']){const h=run('((i)=>'+v+')('+i+')');assert.ok(h.length>800);assert.doesNotMatch(h,/undefined|NaN|null/)}
 for(const [id,duty] of [['prevention','예방규정 작성·제출'],['technology','한국소방산업기술원 기술검토'],['evaluation','예방규정 이행실태 평가']])for(let i=1;i<14;i++){
  const r=run("(()=>{const g=dutyGuide('2026-12-24').find(x=>x.n==='"+duty+"').f['"+i+"'],n=g?g[0]:null,at=q=>dutyStatus({...makeCase('install'),facility:'"+i+"',samePlace:'yes',gen:'other',materials:[{mid:'31',d:'200',q:String(q),confirm:true}]},'"+id+"');if(n===null)return [at(200*5000),'no'];const lim=n>=1e9?n-1e9:200*n;return n===0?[at(200),'yes']:[at(lim)+at(lim-1),'yesno']})()");
  assert.equal(r[0],r[1],duty+' '+i)}});
test('기준·서식: 한도는 제목에 한도, 내용에 수치 / 이동탱크 모래는 알킬알루미늄등만',()=>{const h=run("flowView('7')");assert.match(h,/<h5>시설마다 둘 수 있는 양<\/h5>[^]*?알킬알루미늄등을 싣는 탱크만 1,900L 미만/);
 // 시설별 한도를 쉬운 말로 적은 글이 dutyGuide의 값과 같은지
 equalExpr("(()=>{const d=dutyGuide(TODAY()).find(x=>x.n==='용량·수량 한도').f,N=s=>[...new Set(String(s).replace(/제\\d[종류]?(석유류)?|\\d층/g,'').match(/\\d[\\d,]*/g))].sort().join();return Object.keys(d).filter(k=>!FLOW_LIMIT[k]||N(d[k][1])!==N(FLOW_LIMIT[k].join(' '))).concat(Object.keys(FLOW_LIMIT).filter(k=>!d[k]))})()",[]);assert.match(run("standardGuideView('7')"),/알킬알루미늄등이면 추가로[^]*?마른모래 150L 이상/)});
test('시설별 설치기준: 소화난이도마다 해당하는 곳과 설치할 것이 나뉘고, 줄인 글에 기호가 남지 않음',()=>{
 for(let n=1;n<14;n++){const h=run("standardGuideView('"+n+"')");assert.match(h,/class="fg"/);assert.doesNotMatch(h,/undefined|NaN/);const g=run("fireGrades(FIRE['"+n+"'])");assert.doesNotMatch(g.replace(/<[^>]*>/g,' '),/[~^%&=;]/);assert.match(g,/경보설비/)}
 const t=run("easyText('보유공지(내화구조 / 그 밖): 5배 이하 없음/0.5m, 10배 이하 1m/1.5m, 20배 초과 2m/3m 이상')");assert.match(t,/<th>내화구조<\/th><th>그 밖<\/th>/);assert.match(t,/<td>없음<\/td><td>0.5m 이상<\/td>/);
 assert.equal(run("splitTop('가(나, 다), 라').length"),2)});
test('업무별 흐름도: 업무 검토의 업무가 같은 묶음으로 빠짐없이 나오고, 처분 다섯 가지는 한눈에 보기 안에 있음',()=>{
 const h=run("state.guide.situ='';situList()"),T=JSON.parse(run('JSON.stringify(TASKS.map(t=>[t.id,t.name,t.group]))'));
 for(const [id,name,g] of T.filter(t=>t[0]!=='enforce')){assert.equal(h.split('data-wc="'+id+'"').length-1,1,id);const s=h.split('data-situ="'+g+'"')[1].split('</details>')[0];assert.ok(s.includes('data-wc="'+id+'"')&&s.includes(name),g+' '+name);const c=run("workCard('"+id+"')");assert.match(c,new RegExp('data-action="new-case"[^>]*data-id="'+id+'"|data-id="'+id+'"[^>]*data-action="new-case"'));assert.match(c,/할 일 순서/);assert.doesNotMatch(c,/undefined|NaN|null/)}
 assert.doesNotMatch(h,/data-wc="(?:order|stop|surcharge|fine|crime)"/);const a=run("workCard('all')");for(const k of ['order','stop','surcharge','fine','crime']){assert.ok(a.includes('data-wc="'+k+'"'));assert.match(run("workCard('"+k+"')"),/data-id="enforce"/)}assert.match(a,/처분 종류별 법령 원문/)});
test('메뉴를 누르면 첫 화면: 보던 업무·탭·서식 검색어가 남지 않음',()=>{run("Object.assign(state.guide,{tab:'std',flow:'fac',work:'fine',situ:'검사·처분',facility:'3',q:'과태료'});menuHome('guide');menuHome('forms')");equalExpr("[state.guide.tab,state.guide.flow,state.guide.work,state.guide.situ,state.guide.facility,state.guide.q]",['duty','work','','','',''])});
test('시설별 업무흐름도: 모든 업무가 빠짐없이 한 단계에만 들어감',()=>{
 for(let i=0;i<14;i++){const [names,h]=JSON.parse(run("(()=>{const i='"+(i||'')+"';return JSON.stringify([dutyGuide(TODAY()).filter(x=>!i||x.f[i]).map(x=>x.n),flowView(i)])})()"));
  for(const n of names)if(n!=='설치허가, 변경허가, 완공검사')assert.equal(h.split('<h5>'+(n==='용량·수량 한도'?'시설마다 둘 수 있는 양':n)+'<').length-1,1,i+' '+n);
  for(const n of ['설치허가 신청','완공검사 신청','위치·구조·설비 변경허가','지위승계 신고','용도폐지 신고'])assert.ok(h.includes(n))}
 const g=run("flowView('10')");assert.match(g,/별표 13/);assert.doesNotMatch(g,/별표 (?:7|9|10|14)<|기술검토서/);for(let i=1;i<14;i++){const v=run("flowView('"+i+"')"),n=['2','8','11','12'].includes(String(i))?4:5;assert.equal(v.split('class="flow-node"').length-1,n,'단계 '+i);assert.equal(v.split('<details').length-1,n);assert.equal(v.includes('탱크안전성능검사'),n===5);assert.doesNotMatch(v,/해당 없음|사용 준비/);assert.ok(v.includes('<i>'+n+'</i>')&&!v.includes('<i>'+(n+1)+'</i>'))};assert.match(run("flowView('13')"),/피뢰설비[^]*?별표 4/)});
test('시설별 업무흐름도: 조건을 풀어 쓰고 모든 업무에 설명',()=>{
 assert.equal(run("dutyGuide(TODAY()).filter(x=>x.n!=='설치허가, 변경허가, 완공검사'&&!flowWhat(x.n)).length"),0);
 for(let i=0;i<14;i++){const h=run("flowView('"+(i||'')+"')").replace(/<p class="flow-tip">.*?<\/p>/g,'');for(const m of h.matchAll(/.{8}[\d,]+배/g))assert.match(m[0],/지정수량의|제1석유류/,i+' '+m[0]);assert.doesNotMatch(h,/전부 해당/)}
 assert.match(run("flowView('9')"),/<h5>경보설비[^]*?지정수량의 10배 이상/)});
test('결과의 이어지는 일: 결재 단계가 흐름도와 같고, 배수는 풀어 쓴다',()=>{
 const N=JSON.parse(run("JSON.stringify(NEXT_STEPS)"));for(const [k,a] of Object.entries(N))if(k!=='minor')assert.ok(a.some(x=>x[0].startsWith('내부 결재: ')),k);for(const k of ['minorFixO','minorFixN','inspectionFix'])assert.ok(N[k].some(x=>x[0].startsWith('처분 요청(사법담당자에게)')),k);
 for(const [a,b] of [['10배 이상이면 피뢰침','지정수량의 10배 이상이면 피뢰침'],['1시간당 용적의 20배 이상','1시간당 용적의 20배 이상'],['액체 1.5배 이상','액체 1.5배 이상'],['지정수량 150배 이상이면 대상','지정수량 150배 이상이면 대상'],['20배 이하, 40배 이하','지정수량의 20배 이하, 40배 이하']])assert.equal(run('plainRatio('+JSON.stringify(a)+')'),b)});
test('별표·서식 파일 번호: 한글은 PDF 바로 앞 번호',()=>{const f=JSON.parse(fs.readFileSync(path.join(root,'hazmat-law.json'),'utf8')).files;assert.equal(Object.keys(f).length,88);for(const [k,v] of Object.entries(f))assert.equal(v[1]-v[0],2,k)});
test('사용설명서: 화면 이름이 메뉴와 같고, 번호와 그림이 모두 있음',()=>{
 const M=JSON.parse(fs.readFileSync(path.join(root,'manual/content.json'),'utf8')),pos=JSON.parse(fs.readFileSync(path.join(root,'manual/shots.json'),'utf8')),menu=Object.fromEntries([...fs.readFileSync(path.join(root,'design/live.js'),'utf8').split('const FIELD_MENU=')[1].split('];')[0].matchAll(/\['(\w+)','.','([^']+)'\]/g)].map(m=>[m[1],m[2]]));
 const ch=M.parts.flatMap(p=>p.chapters);assert.equal(new Set(ch.map(c=>c.id)).size,ch.length);for(const [t,,to] of ch.find(c=>c.id==='menu').table)assert.equal(menu[to],t);assert.equal(ch.find(c=>c.id==='menu').table.length,Object.keys(menu).length-1);
 assert.deepEqual(M.parts.map(p=>[p.menu,p.t]),Object.entries(menu),'설명서 순서·이름은 메뉴와 같아야 한다');
 for(const c of ch){const h=run('manualBody('+JSON.stringify(c)+')');assert.doesNotMatch(h,/undefined|NaN/);if(c.steps&&c.img!=='qr'){assert.equal(pos[c.id].length,c.steps.length,c.id);assert.ok(fs.existsSync(path.join(root,'manual/shots/'+c.id+'.webp')));for(const [x,y] of pos[c.id])assert.ok(x>=0&&x<=100&&y>=0&&y<=99,c.id)}if(c.go)assert.ok(menu[c.go])}
 const v=JSON.parse(fs.readFileSync(path.join(root,'app.json'),'utf8')).version;assert.ok(fs.statSync(path.join(root,'manual/위험물어봐_사용설명서.pptx')).size>5e5);assert.equal(fs.readFileSync(path.join(root,'manual/version.txt'),'utf8').trim(),v,'앱 버전을 올리면 make_shots.py와 make_ppt.cjs를 다시 실행')});
test('법령 찾기: 단어·번호·두 낱말로 찾고, 없는 말은 결과가 없음',()=>{
 const F=q=>JSON.parse(run('JSON.stringify(lawFind('+JSON.stringify(q)+').list.map(x=>[x.r.label,x.hits.length]))'));
 assert.deepEqual(F('인화방지망'),[['위험물관리법 시행규칙 별표 4',2]]);assert.deepEqual(F('인화 방지망'),F('인화방지망'));
 for(const [q,l] of [['별표 17','위험물관리법 시행규칙 별표 17'],['규칙 28조','위험물관리법 시행규칙 제28조'],['제39조','위험물관리법 제39조'],['영 별표 1','위험물관리법 시행령 별표 1'],['시행규칙 별표 4','위험물관리법 시행규칙 별표 4']])assert.equal(F(q)[0][0],l,q);
 assert.ok(F('통기관 지름').some(x=>x[0]==='위험물관리법 시행규칙 별표 6'));assert.ok(F('선임신고서').some(x=>x[0]==='위험물관리법 시행규칙 서식 32'));assert.ok(F('안전관리자를 선임').length>1);
 assert.equal(F('없는말임').length,0);assert.equal(F('가').length,0);assert.equal(F('(.*)').length,0);
 // 앱에서 쓰는 모든 법령이 들어 있고, 모든 조문 창이 오류 없이 만들어진다
 assert.equal(run('new Set(lfBuild().map(r=>r.k)).size'),run('Object.keys(LAW).length'));
 assert.equal(run("lfBuild().filter(r=>!r.form&&!lfReader(r.k,r.p,['위험물']).includes('lawhead')).length"),0);
 assert.ok(!run("lfMark('<b>위 험물</b>',['위험물'])").includes('<b>'));
});
test('법령 찾기: 새 시행본은 시행일부터 찾히고, 그 전에는 옛 글로 찾는다',()=>{
 const F=q=>JSON.parse(run('JSON.stringify(lawFind('+JSON.stringify(q)+').list.map(x=>x.r.label))'));
 const set=n=>run(`LAW_DATA=readLawData({schema:1,checkedAt:'2027-01-01',values:[],changes:[],versions:{R:['2026-07-01',dayAdd(TODAY(),${n})],Q:['2026-10-02',dayAdd(TODAY(),${n})]},texts:[{law:'R',ef:dayAdd(TODAY(),${n}),parts:{'제28조':'제28조(제조소의 기준)\\n새로생긴말을 적는다.','제29조':'','별표 8':'별표 8 지하탱크저장소\\n⊞[["나쁜표"]]','<b>':'x'},forms:{'서식 1':'설치허가신청서\\n새서식말'}},{law:'X',ef:'2027-05-01',parts:{}}]})`);
 run('var kd=LAW_DATA');set(1);
 assert.equal(F('새로생긴말').length,0);assert.ok(F('제29조').includes('위험물관리법 시행규칙 제29조'));assert.match(run("lfReader('R','제28조',[])"),/에 바뀝니다/);assert.match(run("lfReader('R','제29조',[])"),/에 삭제됩니다/);assert.equal(run("lfOld('R')+lfOld('Q')"),'');
 set(0);assert.deepEqual(F('새로생긴말'),['위험물관리법 시행규칙 제28조']);assert.deepEqual(F('새서식말'),['위험물관리법 시행규칙 서식 1']);assert.ok(!F('제29조').includes('위험물관리법 시행규칙 제29조'));
 assert.ok(run("lfReader('R','제28조',[])").includes(run("kday(TODAY())+' 시행본'")));assert.equal(run("lfOld('R')"),'');assert.match(run("lfOld('Q')"),/개정 시행/);
 assert.ok(run("lfBuild().some(r=>r.k==='R'&&r.p==='별표 8'&&r.units.length>20)"),'모양이 어긋난 표는 버리고 옛 글을 둔다');assert.equal(run('LAW_DATA.texts.length'),1);
 run('LAW_DATA=kd');assert.equal(F('새로생긴말').length,0);
});
test('별표·서식 검색: 찾은 말을 색으로 표시하고 별표는 그 자리로 연다',()=>{
 const h=run("formGuideView('인화방지망')");assert.match(h,/<button type="button" class="lf-snip" data-lf="R\|별표 4"[^>]*>.*<mark>인화방지망<\/mark>/);
 assert.match(run("formGuideView('선임신고서')"),/<mark>선임신고서<\/mark>/);assert.doesNotMatch(run("formGuideView('')"),/<mark>|lf-snip/);
});
test('업무별·처분별 흐름도: 담당 구분, 앱 값, 조례 개정, 근거',()=>{
 const W=(k,d)=>JSON.parse(run("JSON.stringify(workFlows('"+k+"','"+d+"'))")),by=(a,id)=>a.find(x=>x.id===id),nodes=x=>x.b?x.b.flatMap(b=>b[1]):x.n;
 for(const d of ['2026-12-31','2027-03-01'])for(const k of ['enforce','work'])for(const x of W(k,d)){assert.ok(nodes(x).every(n=>run("!!WORK_ICON['"+n[0]+"']")&&n[1]&&n[2]&&!/undefined|NaN|null/.test(n[2])),x.t);const h=run("wfBody(workFlows('"+k+"','"+d+"').find(x=>x.id==='"+x.id+"'))");assert.match(h,/class="refs">\s*<span class="ref-g"><span class="ref-law">[^<]+<\/span><(?:a|button)/,x.t);assert.doesNotMatch(h,/undefined|결과 보고/)}
 const e=W('enforce','2026-12-31');for(const id of ['fine','surcharge','crime']){const n=by(e,id).n,i=n.findIndex(x=>x[1]==='처분 요청');assert.equal(n[i-1][3],'in');assert.ok(!n[i][3]);assert.ok(n.slice(i+1).every(x=>/^sb/.test(x[3])))}
 assert.ok(by(e,'stop').b[1][1].some(x=>x[1]==='청문 요청 및 청문 통지'&&/법무담당관/.test(x[2])));
 const w=W('work','2026-12-31');for(const t of ['변경허가·변경신고','안전관리자 선임·해임'])assert.ok(w.some(x=>x.t===t));assert.equal(by(w,'install').n[4][2],'처리 5일, 기술검토서 3일');assert.equal(by(w,'temporary').n.at(-1)[2],'90일 이내');assert.equal(by(w,'closure').n[0][2],'폐지일부터 14일 이내');
 assert.ok(by(w,'minor').n.some(x=>x[1]==='시정보완 명령'));assert.ok(!by(W('work','2027-02-17'),'minor').n.some(x=>/시정보완|사전통지/.test(x[1])));
 assert.match(run("flowView('5')"),/탱크를 묻기 전에 신청/);assert.match(run("flowView('10')"),/지하탱크는 묻기 전/);assert.doesNotMatch(run("flowView('2')"),/묻기 전/)});
test('기준·서식: 별표·서식 찾기와 공식 링크',()=>{const h=run("formGuideView('과태료')");assert.match(h,/별표 9/);assert.doesNotMatch(h,/서식 32/);assert.match(run("formGuideView('서식 32')"),/선임신고서/);assert.match(run("formGuideView('zzz')"),/찾는 별표/);
 for(const m of run("formGuideView('')").matchAll(/href="([^"]+)"/g))assert.match(m[1],/^https:\/\/www\.law\.go\.kr\//)});
test('실무 편람: 시설 13종 검색에 전용·공통 별표와 서식이 모두 나옴',()=>{
 const S={1:'3',2:'4',3:'5',4:'6',5:'7',6:'8',7:'9',8:'11',9:'12',10:'13',11:'14',12:'15',13:'3'};
 for(let i=1;i<14;i++){const r=JSON.parse(run("JSON.stringify((()=>{const r=formSearch(f('"+i+"').name);return {fac:r.fac,ids:r.groups.flatMap(g=>g[2].map(x=>x[0]+'|'+x[1]))}})())")),has=x=>r.ids.includes(x);assert.deepEqual(r.fac,[String(i)]);
  for(const x of ['R|별표 '+(i+3),'R|별표 17','R|별표 18','R|별표 1의2','R|서식 '+S[i],i===12?'R|서식 2':'R|서식 1',i===12?'R|서식 17':'R|서식 16',i===12?'R|서식 23':'R|서식 22','R|서식 19','R|서식 28','R|서식 29','R|서식 47','R|별표 2','E|별표 9'])assert.ok(has(x),i+' '+x);
  for(const [n,s] of Object.entries(S))if(s!==S[i])assert.ok(!has('R|서식 '+s),i+' 서식 '+s)}
 equalExpr("formSearch('주유').fac",['10']);equalExpr("formSearch('탱크로리').fac",['7']);equalExpr("formSearch('제조소등').fac.length",13);equalExpr("formSearch('주유취급소').groups[0][2][0][1]",'별표 13')});
test('실무 편람: 내용 검색과 과태료',()=>{equalExpr("formSearch('누설검사관').groups.flatMap(g=>g[2].map(x=>x[1]))",['별표 8']);assert.match(run("formGuideView('방유제')"),/내용: Ⅸ <mark>방유제<\/mark>/);assert.doesNotMatch(run("formGuideView('과태료')"),/규칙 별표 9</)});
test('실무 편람: 파일 번호가 있으면 받기 단추, 형식이 다르면 버림',()=>{const r=run("(()=>{const k=LAW_DATA;LAW_DATA=readLawData({schema:1,checkedAt:'2026-12-24',values:[],changes:[],files:{'R|서식 32':[111,222],'R|서식 1':['1\"',2],'X|서식 2':[1,2]}});try{return [formGuideView('서식 32'),Object.keys(LAW_DATA.files).length]}finally{LAW_DATA=k}})()");assert.match(r[0],/LSW\/flDownload\.do\?flSeq=111/);assert.match(r[0],/flSeq=222/);assert.equal(r[1],1)});
test('기준·서식: 예방규정 기준값이 개정되면 시행일부터 새 값',()=>{const r=run("(()=>{const k=LAW_DATA;LAW_DATA={...LAW_DATA,values:[{key:'prevent.1',from:'2027-01-01',v:20}]};try{return ['2026-12-31','2027-01-01'].map(d=>dutyGuide(d).find(x=>x.n==='예방규정 작성·제출').f['1'][1])}finally{LAW_DATA=k}})()");assert.equal(String(r),'10배 이상,20배 이상')});
test('설치 요약: 옥외탱크 60만 L·3,000배',()=>{const t=need('3',[['31','200','600000']]);for(const r of [/소화난이도 Ⅰ/,/고정식 포소화설비/,/보유공지: 12m/,/660,000 L/,/피뢰침/])assert.match(t,r);assert.doesNotMatch(t,/속보/)});
test('설치 요약: 옥외탱크 1,000만 L 경계에서 자동화재속보·간막이 둑',()=>{const a=need('3',[['31','200','9999999']]),b=need('3',[['31','200','10000000']]);assert.doesNotMatch(a,/^경보설비.*속보/m);assert.match(b,/^경보설비.*속보/m);assert.match(b,/간막이 둑/);assert.doesNotMatch(a,/간막이 둑/)});
test('설치 요약: 옥외탱크 24만 L 미만은 난이도 Ⅰ로 단정하지 않음',()=>{const t=need('3',[['31','200','239999']]);assert.match(t,/소화난이도 Ⅱ/);assert.match(t,/\*액표면적 40㎡/);assert.match(need('3',[['31','200','239999']],"{cond:{surf:'yes'}}"),/소화난이도 Ⅰ/)});
test('설치 요약: 제조소 보유공지·피뢰·경보의 10배, 난이도의 100배 경계',()=>{
 const t=n=>need('1',[['31','200',String(200*n)]]);
 assert.match(t(9),/경보설비: 의무 대상 아님/);assert.doesNotMatch(t(9),/피뢰/);assert.match(t(9),/소화난이도 Ⅲ/);
 assert.match(t(10),/보유공지: 3m/);assert.match(t(10),/피뢰침/);assert.match(t(10),/소화난이도 Ⅱ/);assert.match(t(10.5),/보유공지: 5m/);
 assert.match(t(99),/소화난이도 Ⅱ/);assert.match(t(100),/소화난이도 Ⅰ/)});
test('설치 요약: 옥내·옥외저장소·옥외탱크 보유공지 표 전 구간',()=>{
 for(const [n,w] of [[5,'내화구조가 아니면 0.5m'],[10,'1m, 그 밖 1.5m'],[20,'2m, 그 밖 3m'],[50,'3m, 그 밖 5m'],[200,'5m, 그 밖 10m'],[201,'10m, 그 밖 15m']])assert.ok(need('2',[['31','200',String(200*n)]]).includes(w),n);
 for(const [n,w] of [[10,3],[20,5],[50,9],[200,12],[201,15]])assert.ok(need('8',[['31','200',String(200*n)]]).includes('보유공지: '+w+'m'),n);
 for(const [n,w] of [[500,3],[1000,5],[2000,9],[3000,12],[4000,15]])assert.ok(need('3',[['31','200',String(200*n)]]).includes('보유공지: '+w+'m'),n);
 assert.match(need('3',[['31','200','800200']]),/지름\(긴 변\)과 높이/)});
test('원문 대조(V4.64): 경보설비 10배 경계와 별표 17 검토 안내',()=>{
 const x=(i,q,cond)=>need(i,[['34','1000',String(q)]],'{cond:'+JSON.stringify(cond)+'}'),a=x('1',9999,{floor:'600'}),b=x('1',10000,{floor:'600'}),c=x('1',9999,{floor:'499'});
 assert.match(a,/^경보설비: 의무 대상 아님\(지정수량 10배 미만, 위험물관리법 시행규칙 제42조제1항\)$/m);assert.match(b,/^경보설비: 자동화재탐지설비\(연면적 500㎡ 이상\)/m);assert.match(c,/경보설비: 의무 대상 아님/);assert.doesNotMatch(c,/설치할지 검토/);
 assert.match(need('10',[['31','200','1000']],"{cond:{indoor:'yes'}}"),/^경보설비: 의무 대상 아님\(지정수량 10배 미만[^)]*\)$/m);
});
test('원문 대조(V4.64): 바닥·배출·소화설비·표지·한도',()=>{
 const x=(i,m,cond={})=>need(i,m,'{cond:'+JSON.stringify(cond)+'}');
 for(const m of [['14','500','500'],['15','500','500'],['16','500','500'],['34','1000','1000'],['28','300','300']])assert.match(x('2',[m]),/물이 스며들지 않는 바닥/);
 assert.doesNotMatch(x('2',[['13','100','100']]),/물이 스며들지/);assert.doesNotMatch(x('2',[['4','50','50']]),/물이 스며들지/);assert.match(x('2',[['4','50','50']],{alkali:'yes'}),/물이 스며들지/);
 assert.doesNotMatch(x('2',[['17','500','500']]),/물이 스며들지/);assert.match(x('2',[['17','500','500']],{metal:'yes'}),/물이 스며들지/);assert.match(x('2',[['18','1000','1000']]),/지붕 위로 빼는 배출설비/);assert.doesNotMatch(x('2',[['36','2000','2000']]),/지붕 위로 빼는/);
 assert.match(x('2',[['31','200','30000']]),/이동식 포소화설비\(포소화전을 옥외에 설치\)/);
 assert.match(x('3',[['1','50','5000']]),/소화난이도 Ⅰ\(고체위험물 100배 이상\)/);assert.match(x('3',[['1','50','4999']]),/소화난이도 Ⅱ/);assert.match(x('3',[['28','300','30000']]),/소화난이도 Ⅱ/);assert.match(x('3',[['28','300','30000']],{solid:'yes'}),/소화난이도 Ⅰ/);assert.match(x('9',[['1','50','5000']]),/소화난이도 Ⅰ/);
 assert.match(x('3',[['53','300','900000']]),/방유제: 가장 큰 탱크 용량의 100% 이상/);assert.match(x('3',[['34','1000','10000']]),/방유제: 가장 큰 탱크 용량의 110% 이상/);
 const t=c=>x('4',[['34','1000','4000']],c);assert.match(t({}),/용량은 40배 이하\(/);assert.match(t({multi:'open',up:'yes'}),/2층 이상의 층이라 10배 이하\([^)]*5천 L 이하\)/);assert.match(t({multi:'open',up:'no'}),/용량은 40배 이하/);assert.match(t({surf:'yes'}),/소화난이도 Ⅰ[^\n]*소형수동식소화기 등 2개 이상/);
 const s=(m,c)=>x('2',[m],c).match(/방화 게시판(\([^)]*\))?/)[0];
 assert.equal(s(['28','300','300']),'방화 게시판(물기엄금·자연발화성이면 화기엄금)');assert.equal(s(['28','300','300'],{third:'w'}),'방화 게시판(물기엄금)');assert.equal(s(['29','300','300']),'방화 게시판(자연발화성이면 화기엄금·금수성이면 물기엄금)');assert.equal(s(['28','300','300'],{third:'b'}),'방화 게시판(화기엄금·물기엄금)');assert.equal(s(['25','50','50'],{third:'p'}),'방화 게시판(화기엄금)');assert.equal(s(['23','20','20']),'방화 게시판(화기엄금)');assert.equal(s(['19','10','10']),'방화 게시판(화기엄금·물기엄금)');
 const g=c=>x('13',[['31','200','1000']],{mixed:'open',...c});assert.match(g({}),/소화난이도 Ⅰ/);assert.match(g({sp16:'yes'}),/소화난이도 Ⅰ/);assert.match(g({sp16:'yes',spt:'chem'}),/소화난이도 Ⅱ/);
 assert.match(x('2',[['38','6000','6000']]),/인화점 100℃ 이상인 제4류만 저장$/m);assert.match(x('1',[['31','200','2000']]),/특고압가공전선 3m\(35,000V 초과는 5m\)/);
 for(const i of ['3','4','5','9'])assert.match(run("MANAGER_EASY['"+i+"']"),/보일러·버너 등에 공급하는 탱크저장소/);
 assert.match(run("LAW_MORE.R['별표 16']"),/있어서는 Ⅺ에 정하는 특례/);assert.match(run("LAW_MORE.R['별표 16']"),/강화되는 기준은 Ⅻ에 따라야/);
 assert.match(run("GUIDE_TEXT"),/탱크 1기면 그 용량의 110% 이상/);
});
test('원문 대조(V4.66): 성질에 따라 달라지는 기준',()=>{
 const x=(i,m,cond={})=>need(i,m,'{cond:'+JSON.stringify(cond)+'}'),R=run('LAW_MORE.R');
 // 별표 5 부표 1·2를 원문 표에서 그대로 읽어 앱 표와 대조
 const box=R['별표 5 부표'],g=JSON.parse(box.match(/▦(\{.*\})/)[1]).s.filter(r=>r[0]>=15&&r[2]>=12).map(r=>Number(String(r[4]).match(/\d+/)[0]));
 assert.deepEqual(JSON.parse(run('JSON.stringify(DESIG_SAFE.flatMap(r=>r.slice(1).flat()))')),g);
 const p2=JSON.parse(box.slice(box.indexOf('부표 2]')).match(/⊞(\[\[.*\]\])/)[1]).slice(2).flatMap(r=>[parseFloat(r[1][0]),parseFloat(r[2][0])]);
 assert.deepEqual(JSON.parse(run('JSON.stringify(DESIG_GAP.flatMap(r=>[Number(r[1]),r[2]]))')),p2);
 const d=q=>x('2',[['40','10',String(q)]]);
 assert.match(d(100),/보유공지: 지정과산화물[^\n]*5m 이상, 없으면 15m 이상/);assert.match(d(100),/주거 20m\(담·토제가 없으면 40m\)/);assert.match(d(101),/6\.5m 이상, 없으면 20m/);assert.match(d(50),/3m 이상, 없으면 10m 이상[^\n]*2m 이상/);assert.doesNotMatch(d(100),/소규모 특례/);
 assert.match(x('2',[['40','100','1000']]),/보유공지: 내화구조 1m/);
 assert.match(x('1',[['47','100','1000']]),/모두 110\.1m 이상/);assert.match(x('1',[['47','100','100']]),/모두 51\.1m 이상/);assert.match(x('13',[['47','100','800']]),/모두 102\.2m 이상/);assert.match(x('1',[['47','100','99'],['31','200','2000']]),/안전거리: 주거 10m/);
 assert.match(x('7',[['21','10','100']]),/두께 10mm 이상 강판[^\n]*1,900L 미만/);assert.doesNotMatch(x('7',[['31','200','1000']]),/1,900L/);
 assert.match(x('3',[['38','6000','600000']],{hp:'yes'}),/고인화점 특례[^\n]*별표 6 Ⅹ[^\n]*보유공지 3m 이상, 방유제 용량 100%/);assert.match(x('8',[['38','6000','600000']],{hp:'yes'}),/별표 11 Ⅱ[^\n]*6m 이상/);assert.doesNotMatch(x('3',[['38','6000','600000']]),/고인화점 특례:/);
 const S=(f,m,cond={})=>run("(()=>{newCase('inspection');const c=active();Object.assign(c,{facility:'"+f+"',permitMode:'permitted',samePlace:'yes',cond:"+JSON.stringify(cond)+",materials:"+JSON.stringify(m.map(([mid,d,q])=>({mid,d,q,confirm:true})))+"});const r=siteItems(c).map(a=>a.title+': '+a.hint+(a.ms?' ['+a.ms.min+'~'+a.ms.max+']':'')).join('\\n');state.cases=state.cases.filter(y=>y!==c);state.active='';return r})()");
 assert.doesNotMatch(S('3',[['53','300','30000']]),/방유제와 탱크 사이 거리/);assert.match(S('3',[['34','1000','30000']]),/방유제와 탱크 사이 거리/);
 assert.match(S('4',[['34','1000','4000']],{multi:'open',up:'yes'}),/탱크 용량: 용량 합계 2층 이상의 층이라 10배 이하/);assert.match(S('4',[['34','1000','4000']],{multi:'open'}),/출입구 방화문: 자동폐쇄식 60분/);assert.match(S('4',[['34','1000','4000']]),/탱크 용량: 용량 합계 40배 이하/);
 assert.match(S('2',[['40','10','100']]),/안전거리: 지정과산화물[^\n]*\[40~/);assert.match(S('2',[['40','10','100']]),/출입구 방화문: 60분/);assert.match(S('1',[['47','100','1000']]),/안전거리:[^\n]*\[110\.1~/);assert.match(S('2',[['31','200','400']]),/안전거리:[^\n]*\[10~/);
 assert.match(S('7',[['21','10','100']]),/두께 10mm/);assert.match(R['별표 4'],/D = 51\.1 × ∛N\nD : 거리/);
});
test('설치 요약: 제6류만이면 피뢰침·안전거리 제외, 방유제 100%',()=>{const t=need('3',[['53','300','900000']]);assert.doesNotMatch(t,/피뢰|안전거리|110%/);assert.match(t,/소화난이도 Ⅲ/)});
test('임시저장 처리기한 5일, 없앤 업무 기록 옮기기',()=>{
 equalExpr("processResult({procId:'temporary',receipt:'2026-12-14T09:00'},'temporary').date",'2026-12-18');equalExpr("processLabel(PROCESS.find(p=>p.id==='temporary'))",'유기 · 5일');
 equalExpr("['tempchange','small'].map(x=>!!T(x))",[false,false]);
 equalExpr("(()=>{const a=makeCase('temporary'),b={...a,id:'bbbbbbbbbb',task:'tempchange',start:'2026-12-01',period:'30',notes:'메모'},s={...a,id:'cccccccccc',task:'small'},r=parseBackup({format:'hazmat-workspace',version:VERSION,cases:[a,b,s],standalone:null}).cases;return [r.length,r[1].task,r[1].start,r[1].notes,caseProcessLabel(r[1])]})()",[2,'temporary','2026-12-01','메모','유기 · 5일'])});
const HC=(t,fa,q,x='',mid='34',d='1000')=>"checklist({...makeCase('"+t+"'),facility:'"+fa+"',samePlace:'yes',materials:[{mid:'"+mid+"',d:'"+d+"',q:'"+q+"',confirm:true}]"+(x?','+x:'')+"})";
const HINT=(s,w)=>run("(a=>a.find(v=>v.title.includes('"+w+"'))?.hint??null)("+s+")");
test('체크리스트: 관할 확인·조건부 표시 없음, 모든 시설·업무 생성',()=>{for(const t of JSON.parse(run('JSON.stringify(TASKS.map(t=>t.id))')))for(let n=0;n<14;n++)for(const q of ['','500','30000','2000000','700000000'])assert.ok(run(q?HC(t,n||'',q):"checklist({...makeCase('"+t+"'),facility:'"+(n||'')+"'})")&&run("(a=>a.length>0&&a.every(v=>typeof v.hint==='string'&&!/undefined|NaN|null|\\[object/.test(v.hint)&&!v.title.includes('관할 및 신청')))("+(q?HC(t,n||'',q):"checklist({...makeCase('"+t+"'),facility:'"+(n||'')+"'})")+")"),t+n+q);assert.doesNotMatch(run("checkBody({...makeCase('install'),facility:'2'})"),/조건부/)});
test('수수료: 배수·용량 경계(별표 25)',()=>{for(const [fa,q,v] of [['1','10000','40,000원'],['1','10001','50,000원'],['13','200000','75,000원'],['1','200001','90,000원'],['2','10000','20,000원'],['2','200001','65,000원'],['3','100000','20,000원'],['3','499999','25,000원'],['3','1000000','80,000원 + 기술검토'],['5','100001','40,000원'],['4','9000','25,000원'],['8','9000','15,000원'],['11','20000','30,000원 (제1종)'],['11','20001','40,000원 (제2종)'],['10','9000','60,000원']])assert.ok(HINT(HC('install',fa,q),'수수료').startsWith(v),fa+' '+q+' '+HINT(HC('install',fa,q),'수수료'));
 assert.match(HINT(HC('change','1','20000'),'변경허가 신청서'),/25,000원/);assert.match(HINT(HC('complete','4','9000'),'완공검사 신청서'),/12,500원/);
 for(const [q,v] of [['10000','10,000원'],['500000','20,000원'],['999999','50,000원'],['1000000','350,000원'],['1100001','392,000원'],['90000000','1,500,000원']])assert.ok(HINT(HC('tanktest','3',q),'검사 신청서').includes('충수검사 '+v+' '),q);
 for(const [q,v] of [['10000','20,000원'],['20000','30,000원'],['20001','40,000원']])assert.ok(HINT(HC('tanktest','5',q),'검사 신청서').includes('수압검사 '+v),q)});
test('해당하지 않는 항목은 빠지고 해당하면 답과 함께 나옴',()=>{
 for(const [fa,q,on] of [['1','999999',false],['1','1000000',true],['3','499999',false],['3','500000',true],['9','1000',true],['12','1000',true],['2','9000000',false]])assert.equal(HINT(HC('install',fa,q),'추가서류')!==null,on,fa+q);
 assert.equal(HINT(HC('install','5','30000'),'설계도서'),null);assert.match(HINT(HC('install','2','150000'),'설계도서'),/소화난이도 Ⅰ.*자동화재탐지설비/);assert.match(HINT(HC('install','4','15000'),'설계도서'),/설치 대상 아님/);
 assert.match(HINT(HC('install','2','30000'),'설치허가 예외'),/②는 해당 없음/);assert.equal(HINT(HC('install','1','30000'),'설치허가 예외'),null);
 assert.equal(HINT(HC('install','2','500','','13','100'),'액상 위험물'),null);assert.match(HINT(HC('install','2','500','','51','300'),'면적 제한'),/1,000㎡ 이하/);assert.equal(HINT(HC('install','2','500','','51','300'),'안전거리'),null);
 assert.match(HINT(HC('install','8','500','','30','50'),'허용 품명'),/특수인화물은\(는\) 허용 품명이 아님/);
 assert.equal(HINT(HC('complete','2','500'),'탱크안전성능'),null);assert.match(HINT(HC('install','5','20000'),'재질'),/6\.10mm/)});
test('임시저장 공지: 종전·개정 조례 모두 배수별 너비 표시',()=>{for(const b of ['2026-12-24','2027-03-01'])for(const [q,m] of [['50000',3],['50001',4],['200000',4],['200001',5]])assert.ok(HINT(HC('temporary','2',q,"basis:'"+b+"'"),'임시 저장·취급 장소').split('\n')[0].endsWith('폭 '+m+'m 이상'),b+q);
 for(const [q,on] of [['99999',false],['100000',true]])assert.equal(HINT(HC('temporary','2',q,"basis:'2026-12-24'"),'대형소화기')!==null,on)});
test('조례 특례: 대상 항목에만 확인 줄과 제12조 근거',()=>{
 const L=(o)=>JSON.parse(run("(()=>{const c={...makeCase('"+o.task+"'),..."+JSON.stringify(o)+",materials:[{id:'x',mid:'31',d:'200',q:'"+(o.q||'454')+"'}]};return JSON.stringify((isSite(c)?siteItems(c):checklist(c)).map(a=>[a.title,a.ref,a.hint]))})()")),on=a=>/(^|\n)특례 적용 가능 여부 확인 \(경기도 위험물안전관리 조례\((종전|개정)\) 제12조\)/.test(a[2]);
 for(const [basis,k] of [['2026-12-30','O'],['2027-03-01','N']]){
  const t=L({task:'temporary',basis,facility:'8'});for(const a of t)assert.equal(on(a),a[1].split(';').includes(k+':제12조'),a[0]);
  for(const n of ['배수별 공지','경계표시','소화기','실제 위험물','안전거리','임시적 장소'])assert.ok(on(t.find(a=>a[0].includes(n))),basis+n);
  assert.ok(!t.some(a=>on(a)&&a[1].includes('E:별표 2')));for(const n of ['승인 신청서','공공 안전','안전관리책임자','재난 발생','허용 품명'])assert.ok(!on(t.find(a=>a[0].includes(n))),basis+n);
  assert.match(t.find(a=>a[0].includes('임시적 장소'))[2],/90일은 특례 대상 아님/);
  for(const o of [{task:'minor'},{task:'inspection',permitMode:'minor'}]){const m=L({...o,basis,minorPlace:'in',minorBuilt:'new',q:'100'});assert.ok(on(m.find(a=>a[0]==='소화기구')));for(const n of ['저장·취급 장소의 안전과 청결','누출·발화 방지 조치'])assert.ok(!on(m.find(a=>a[0]===n)))}
  for(const o of [{permitMode:'permitted',facility:'8'},{permitMode:'none'}])assert.ok(!L({task:'inspection',basis,...o}).some(on))}});
test('항목 답을 바꿔도 저장된 확인 기록이 이어짐',()=>equalExpr("(()=>{const c={...makeCase('install'),facility:'2'},a=checklist(c).find(v=>v.title==='수수료');return a.id===criterionKey('task',T('install').items.at(-1))})()",true));
test('변경 일정 제목: 조례만·법령만·둘 다·없음',()=>{const T=(today,ch)=>run("(()=>{const D=LAW_DATA;try{LAW_DATA={...D,changes:"+JSON.stringify(ch)+"};return lawSchedule('"+today+"')}finally{LAW_DATA=D}})()"),t=h=>h.match(/<h2>(.*?)<\/h2>/)[1],E=(law,ef,part='제15조')=>({law,part,title:'',ef,no:'1',kind:'notice',keys:[]});
 assert.equal(t(T('2026-12-24',[])),'조례 변경 일정');assert.equal(t(T('2026-12-24',[E('E','2027-03-01')])),'법령·조례 변경 일정');assert.equal(t(T('2027-09-01',[E('E','2027-10-01')])),'법령 변경 일정');assert.equal(t(T('2027-09-01',[E('N','2027-10-01')])),'조례 변경 일정');
 assert.match(T('2027-09-01',[]),/예정된 변경이 없습니다/);assert.match(T('2026-12-24',[]),/전부개정 시행 예정 · 55일 남음/);assert.match(T('2027-03-01',[]),/전부개정 시행 중/);assert.match(T('2027-09-01',[1,2,3,4,5].map(n=>E('R','2027-10-01','별표 '+n))),/별표 3 외 2건/)});
test('시설 조건: 별표 17의 경계와 예외, 고른 것만 표시',()=>{
 const c=(o)=>'{cond:'+JSON.stringify(o)+'}',G=(f,m,o)=>need(f,m,c(o)),gas=q=>[['31','200',String(q)]],lo=[['38','6000','3000']];
 for(const [v,w] of [['599','Ⅲ'],['600','Ⅱ'],['999','Ⅱ'],['1000','Ⅰ']])assert.ok(G('1',gas(400),{floor:v}).includes('소화난이도 '+w+'('),v);
 assert.match(G('1',gas(2000),{floor:'500'}),/경보설비: 자동화재탐지설비\(연면적 500㎡ 이상\)/);assert.match(G('1',gas(400),{floor:'499'}),/의무 대상 아님/);assert.match(G('1',gas(400),{high:'yes'}),/소화난이도 Ⅰ\(6m/);
 assert.match(G('1',gas(20000),{inside:'yes'}),/자동화재탐지설비\(옥내에서/);assert.match(G('1',gas(20000),{inside:'no'}),/중 1종 이상/);
 for(const [v,w] of [['150','Ⅲ'],['151','Ⅰ']])assert.ok(G('2',gas(400),{floor:v}).includes('소화난이도 '+w+'('),v);
 assert.match(G('2',gas(400),{floor:'151',split:'yes'}),/소화난이도 Ⅱ[^]*의무 대상 아님\([^)]*\)\n/);assert.match(G('2',gas(2000),{floor:'500',split:'yes'}),/자동화재탐지설비\(연면적 500㎡/);
 assert.match(G('2',lo,{floor:'499',mixed:'open'}),/소화난이도 Ⅱ[^]*의무 대상 아님\([^)]*\)\n/);assert.match(G('2',gas(400),{mixed:'open'}),/소화난이도 Ⅰ[^]*스프링클러 또는 고정식/);assert.match(G('2',gas(400),{multi:'yes',high:'yes'}),/소화난이도 Ⅱ/);
 assert.match(G('4',[['34','1000','10000']],{multi:'open',f38:'yes'}),/소화난이도 Ⅰ[^]*자동화재탐지설비/);assert.match(G('10',gas(4000),{a500:'yes'}),/소화난이도 Ⅰ[^]*스프링클러설비\(건축물\)/);
 assert.match(G('9',gas(4000),{surf:'yes'}),/소화난이도 Ⅰ/);assert.match(G('3',[['38','6000','6000000']],{hp:'yes'}),/소화난이도 Ⅲ/);assert.match(G('8',[['13','100','50000']],{sulf:'100'}),/소화난이도 Ⅰ/);assert.match(G('8',[['13','100','50000']],{sulf:'4.9'}),/소화난이도 Ⅲ/);
 for(const f of ['1','2','3','4','5','6','7','8','9','10','11','12','13']){const h=run("(()=>{const c={...makeCase('inspection'),facility:'"+f+"',samePlace:'yes',materials:[{mid:'31',d:'200',q:'4000',confirm:true}]};return dutyOverview(c)+JSON.stringify(checklist(c).map(a=>[a.title,a.hint]))})()");assert.doesNotMatch(h,/추가 확인|더 확인할 조건|확인 필요<|이면 소화난이도|이면 자동화재탐지|Ⅰ등급이면/,f)}
 equalExpr("(()=>{const c={...makeCase('install'),facility:'2',cond:{floor:'200',high:'yes'}};const b=sanitizeCase({...c,cond:{...c.cond,bad:'<b>',x:'yes'}});setField(c,'facility','3');return [b.cond,c.cond]})()",[{floor:'200',high:'yes'},{}]);
});
test('설치 요약: 배수 미입력·주유취급소·이동탱크·임시저장',()=>{
 assert.match(need('1',[]),/\?보유공지: 배수를 입력/);assert.doesNotMatch(need('10',[['31','200','50000']]),/유도등/);assert.match(need('10',[['31','200','50000']],"{cond:{indoor:'yes'}}"),/소화난이도 Ⅱ[^]*자동화재탐지설비\(옥내주유취급소\)[^]*유도등/);
 const m=need('7',[['31','200','20000']]);assert.match(m,/자동차용소화기 2개/);assert.match(m,/접지도선/);assert.doesNotMatch(m,/경보설비/);
 assert.equal(need('3',[],"{permitMode:'temp'}"),'')});
test('설치 요약: 시설 13종 모두 비어 있지 않고 유지관리 항목 아래 한 번만 표시',()=>{for(let i=1;i<14;i++){const h=run("dutyOverview({...makeCase('install'),facility:'"+i+"',samePlace:'yes',materials:[{mid:'31',d:'200',q:'20000',confirm:true}]},false)");assert.equal((h.match(/class="needs"/g)||[]).length,1);assert.ok(h.indexOf('class="needs"')>h.indexOf('시설 유지관리'));assert.doesNotMatch(h,/undefined|NaN/)}});
test('설치 요약: 별표 17이 개정되면 원문 확인 경고',()=>{
 run("var keepLaw=LAW_DATA;LAW_DATA={...LAW_DATA,changes:[{id:'x',law:'R',part:'별표 17',title:'',ef:'2026-08-01',no:'',kind:'notice',keys:[]}]}");
 const h=d=>run("needsBlock({...makeCase('install'),facility:'1',basis:'"+d+"'})");
 try{assert.match(h('2026-08-01'),/개정 전 기준/);assert.doesNotMatch(h('2026-07-31'),/개정 전 기준/)}finally{run('LAW_DATA=keepLaw')}});
test('현황 상태 분류: 진행·보완·7일 경계·완료 및 만료 제외',()=>{
 run("var today=TODAY(),mk=(label,offset,status='진행 중')=>({...makeCase('temporary'),label,start:dayAdd(today,offset),period:'1',facility:'2',status}),a0=mk('진행',9),a1=mk('보완',8),a2=mk('오늘',0),a3=mk('7일',7),a4=mk('지난날',-1),a5=mk('완료',1,'검토 기록 완료');a1.checks[checklist(a1)[0].id]={status:'fix',note:''};state.cases=[a0,a1,a2,a3,a4,a5]");
 equalExpr("['all','open','fix','soon','done'].map(caseCount)",[6,5,1,2,1]);
});
test('기한 지남: 처리기한은 시각까지, 완료 건 제외, 홈·검토함 표시',()=>{
 equalExpr("caseCount('late')",1);equalExpr("[isLate('2026-12-28 09:00','2026-12-28 09:01'),isLate('2026-12-28 09:00','2026-12-28 08:59'),isLate('2026-12-28','2026-12-28 23:00'),isLate('2026-12-27','2026-12-28 00:00')]",[true,false,false,true]);
 assert.match(run('lateAlert()'),/기한이 지난 건 1개/);run("state.caseFilter='all';go('cases')");const h=node('#main').innerHTML;assert.match(h,/기한 지남 1/);assert.ok(h.indexOf('지난날 ·')<h.indexOf('7일 ·'));assert.match(h,/승인기간 종료 [^<]*지남/);
 run("var a4s=a4.status;a4.status='검토 기록 완료'");equalExpr("caseCount('late')",0);assert.equal(run('lateAlert()'),'');run("a4.status=a4s")});
test('파일의 근거는 법령 이름으로, 다음 할 일은 끝난 뒤에만',()=>{
 equalExpr("refText('R:별표 13;O:제11조제3항제2호;L:제5조')",'위험물관리법 시행규칙 별표 13, 경기도 위험물안전관리 조례(종전) 제11조제3항제2호, 위험물관리법 제5조');
 for(const t of JSON.parse(run('JSON.stringify(TASKS.map(t=>t.id))'))){run("var fx={...makeCase('"+t+"'),facility:'"+(t==='temporary'?'8':'3')+"',samePlace:'yes',start:'2026-12-28',period:'30',materials:[{mid:'34',d:'1000',q:'20000',confirm:true}]}");
  for(const x of ['txtReport(fx)','new TextDecoder().decode(caseXlsx(fx))'])assert.doesNotMatch(run(x),/(^|[^A-Za-z])(L|E|R|O|N|P|M|ME|B|A|C):(제|별표|부칙)/m,t);
  equalExpr('nextSteps(fx).length',0);run("checklist(fx).forEach(a=>fx.checks[a.id]={status:'ok',note:''})");if(!['education','brigade','enforce','minor'].includes(t))assert.ok(run('nextSteps(fx).length')>0,t);if(!['enforce','minor'].includes(t))assert.doesNotMatch(run('keyText(fx)'),/undefined|null|입력/,t)}});
test('홈 현황 4개 실제 버튼과 클릭 → 필터 → 해당 기록',()=>{
 run("go('home')");assert.equal((node('#main').innerHTML.match(/data-action="case-filter"/g)||[]).length,4);
 for(const [key,label,no] of [['fix','보완','완료'],['soon','오늘','지난날'],['done','완료','보완']]){
  const b={dataset:{action:'case-filter',filter:key}};
  listeners.click({target:{closest(sel){return sel==='[data-action]'?b:null}}});
  equalExpr("[state.view,state.caseFilter]",['cases',key]);
  assert.match(node('#main').innerHTML,new RegExp('<h3>'+label+' ·'));
  assert.doesNotMatch(node('#main').innerHTML,new RegExp('<h3>'+no+' ·'));
 }
 run("openCases('all')");equalExpr('state.caseFilter','all');
});
test('카드 0건에서도 필터된 빈 화면 열기',()=>{run("state.cases=[];openCases('soon')");assert.match(node('#main').innerHTML,/해당 상태의 검토 기록이 없습니다/);assert.match(node('#main').innerHTML,/7일 내 기한 0/);});
test('첨부 사진 입력 예시: 1,000만 L 및 1만배 실제 value 자동 입력',()=>{
 run("var auto=oc(10000000);refreshDuty(auto)");
 assert.equal(node('#liquidAuto').value,'10,000,000');assert.equal(node('#siteIVAuto').value,'10,000');
 assert.match(run('dutyFields(auto,true)'),/id="liquidAuto" readonly[^>]*value="10,000,000"/);
 assert.equal(run('auto.siteIV'),'');assert.equal(run('auto.liquid'),'');
});
test('자동값 즉시 변경·입력 오류 시 초기화·수정 manual 우선',()=>{
 run("auto.materials[0].q='30000';refreshDuty(auto)");assert.equal(node('#liquidAuto').value,'30,000');assert.equal(node('#siteIVAuto').value,'30');
 run("auto.liquid='500000';refreshDuty(auto)");assert.equal(node('#liquidAuto').value,'500,000');assert.match(node('#liquidHint').textContent,/직접 확인값 우선/);
 run("auto.liquid='bad';refreshDuty(auto)");assert.equal(node('#liquidAuto').value,'');
 run("auto.liquid='';auto.materials[0].q='';refreshDuty(auto)");assert.equal(node('#liquidAuto').value,'');assert.equal(node('#siteIVAuto').value,'');
});
test('다른 단위와 혼합 입력: L 소계는 표시하되 완전한 허가용량 확정하지 않음',()=>{
 run("var mix=oc(30000);mix.materials.push({mid:m1.id,d:'1000',q:'1000'});refreshDuty(mix)");
 assert.equal(node('#liquidAuto').value,'');assert.match(node('#liquidHint').textContent,/30,000 L/);assert.equal(node('#siteIVAuto').value,'30');
});
test('V1.4 자료 불러오기 시 동일 체크리스트 키 보존',()=>{
 run("var restored=oc(3000000);restored.checks[checklist(restored)[0].id]={status:'ok',note:'근거 확인'}");
 equalExpr("Object.keys(parseBackup({format:'hazmat-workspace',version:'1.4.0',cases:[restored]}).cases[0].checks).length",1)
});
test('원문 대조(V4.67): 옥내저장소 유형·옥내탱크 품명·일반취급소 특례·주유취급소 종류',()=>{
 const x=(i,m,cond={})=>need(i,m,'{cond:'+JSON.stringify(cond)+'}'),site=(f,m,cond)=>run("(()=>{const c=makeCase('inspection');c.permitMode='permitted';c.samePlace='yes';c.facility='"+f+"';c.cond="+JSON.stringify(cond)+";c.materials="+JSON.stringify(m.map(a=>({mid:a[0],d:a[1],q:a[2],confirm:true})))+";return siteItems(c).map(a=>a.title+': '+a.hint).join('\\n')})()");
 const gas=['31','200','6000'];
 assert.match(x('2',[gas],{small:'yes'}),/보유공지: 소규모 특례\([^)]*\): 2m 이상/);assert.match(x('2',[['31','200','4000']],{small:'yes'}),/: 1m 이상/);assert.match(x('2',[['31','200','1000']],{small:'yes'}),/필요 없음\(5배 이하\)/);
 assert.match(x('2',[['38','6000','180000']],{small:'yes',hp:'yes'}),/별표 5 Ⅶ의 기준을 모두 갖추면 안전거리·보유공지·피뢰침 제외/);assert.match(x('2',[['38','6000','180000']],{small:'yes',hp:'yes',high:'yes'}),/별표 5 Ⅶ의 기준을 모두 갖추면 안전거리 제외/);
 assert.match(x('2',[gas],{mixed:'open'}),/설치 제한: 복합용도 건축물에는 지정수량 20배 이하만/);assert.match(x('2',[gas],{multi:'yes'}),/설치 제한: 다층건물에는/);assert.doesNotMatch(x('2',[['38','6000','6000']],{multi:'yes'}),/설치 제한/);
 assert.match(site('2',[['31','200','2000']],{mixed:'open'}),/바닥면적: 하나의 저장창고 바닥면적 75㎡ 이하/);assert.match(site('2',[gas],{small:'yes'}),/바닥면적 150㎡ 이하/);assert.match(site('2',[['31','200','2000'],['36','2000','20000']],{}),/1,500㎡ 이하\(그중 제1석유류/);assert.doesNotMatch(site('2',[['31','200','2000']],{}),/1,500㎡/);
 const t=(m,c)=>x('4',[m],c);assert.match(t(['31','200','1000'],{multi:'open'}),/둘 수 없는 품명: 제1석유류/);assert.match(t(['53','300','600'],{multi:'sep',up:'yes'}),/질산: 1층 또는 지하층에만/);assert.doesNotMatch(t(['53','300','600'],{multi:'sep',up:'no'}),/설치 제한/);assert.doesNotMatch(t(['31','200','1000'],{multi:'no'}),/설치 제한/);
 const g=(m,c)=>x('13',[m],{sp16:'yes',...c});
 assert.match(g(['34','1000','5000'],{spt:'burner'}),/보유공지: 특례 기준을 모두 갖추면 적용하지 않음/);assert.match(g(['31','200','1000'],{spt:'burner'}),/쓸 수 없음: 입력한 품명/);assert.match(g(['34','1000','30000'],{spt:'burner'}),/쓸 수 없음: 지정수량 30배 미만이 아님/);assert.match(g(['34','1000','29999'],{spt:'burner'}),/특례: 보일러등 특례\(별표 16 Ⅴ, /);
 assert.match(g(['38','6000','270000'],{spt:'hyd'}),/피뢰설비: 특례 기준을 모두 갖추면 제외/);assert.match(g(['38','6000','120000'],{spt:'oil'}),/피뢰설비: 피뢰침/);assert.match(g(['47','100','1000'],{spt:'chem'}),/쓸 수 없음/);
 const cut=site('13',[['38','6000','30000']],{sp16:'yes',spt:'cut'}),hyd=site('13',[['38','6000','30000']],{sp16:'yes',spt:'hyd'});assert.match(cut,/환기 급기구:/);assert.doesNotMatch(cut,/정전기 제거:/);assert.doesNotMatch(hyd,/환기 급기구:|정전기 제거:/);assert.match(hyd,/배관:/);
 const o=(k,c={})=>site('10',[['31','200','20000']],{gasType:k,...c});
 assert.match(o('highway'),/60,000L 이하/);assert.match(o('normal'),/주유용·급유용 50,000L 이하/);assert.doesNotMatch(o('ship'),/담 또는 벽:/);assert.match(o('ship'),/주유관 길이: 길이 제한 없음/);assert.doesNotMatch(o('rail'),/담 또는 벽:|전용탱크:|도로경계선|시설 표지와/);assert.match(o('air'),/항공기와 전기적으로 접속/);assert.match(o('own'),/너비 15m·길이 6m 기준은 적용하지 않음/);assert.match(o('normal',{a500:'yes'}),/벽은 내화구조, 기둥/);
 assert.doesNotMatch(site('3',[['19','10','2000']],{solid:'yes'}),/방유제/);assert.match(site('3',[['19','10','2000']],{solid:'yes'}),/방수성 불연재료로 만든 피복설비/);
 assert.match(x('1',[['39','10000','200000']],{hp:'yes'}),/소화난이도 Ⅲ\(고인화점위험물만 저장·취급\)/);
 assert.ok(run("VIOLATIONS.find(v=>v.k==='o4').to")==='2027-02-16');
});
test('원문 대조(V4.68): 이동탱크 저장 온도, 개정 조례 제3류 유리·임시저장 근거',()=>{
 const s=(m,d)=>run("(()=>{const c=makeCase('inspection');c.permitMode='permitted';c.facility='7';c.samePlace='yes';c.materials=[{mid:'"+m+"',d:'"+d+"',q:'5000',confirm:true}];return siteItems(c).map(x=>x.title+': '+x.hint).join('\\n')})()");
 assert.match(s('30',50),/저장 온도 유지: .*비점 이하, 없으면 40℃ 이하/);assert.doesNotMatch(s('31',200),/저장 온도 유지/);
 const T=run("(()=>{const c=makeCase('temporary');c.facility='2';c.basis='2027-03-02';c.samePlace='yes';c.materials=[{mid:'31',d:'200',q:'30000',confirm:true}];return checklist(c).filter(x=>x.gid==='facility').map(x=>x.title+'|'+x.ref).join('\\n')})()");
 assert.match(T,/표지·게시판·금연표지\|.*N:제10조제3항제4호/);assert.match(T,/안전거리 및 예외\|.*N:제10조제3항제2호/);
 assert.match(run("(()=>{const c=makeCase('minor');c.basis='2027-03-02';c.minorPlace='in';c.minorBuilt='new';c.samePlace='yes';c.materials=[{mid:'19',d:'10',q:'1',confirm:true}];return checklist(c).map(x=>x.hint).join('\\n')})()"),/문·창 유리는 망입유리나 방화유리/);
});
test('시설 조건 「모름」: 판정은 고르지 않은 것과 같고, 달라질 수 있는 결과를 따로 표시',()=>{
 const mk=(f,m,cond,x='')=>"(()=>{const c=makeCase('inspection');c.permitMode='permitted';c.facility='"+f+"';c.samePlace='yes';c.materials=["+JSON.stringify({mid:m[0],d:m[1],q:m[2],confirm:true})+"];c.cond="+JSON.stringify(cond)+";"+x+"})()";
 const by=(f,m,cond)=>JSON.parse(run(mk(f,m,cond,'return JSON.stringify(needsAlt(c,facilityNeeds(c)).by)'))),g=['34','1000','20000'];
 const a=by('1',g,{floor:'unk',high:'unk',tank:'no'});assert.match(a['소화설비'][0].join(),/연면적 1,000㎡ 이상 또는 지반면에서 6m 이상 높이에 취급설비,소화난이도 Ⅰ\. /);assert.deepEqual(a['경보설비'],[['연면적 500㎡ 이상','자동화재탐지설비']]);
 assert.deepEqual(by('1',g,{floor:'1200',high:'unk'}),{});assert.equal(by('1',['34','1000','3000'],{floor:'unk'})['경보설비'],undefined);
 assert.match(JSON.stringify(by('1',g,{tank:'unk'})),/충수·수압/);assert.match(by('10',['31','200','20000'],{indoor:'unk',upper:'unk'})['피난설비'][0][0],/옥내주유취급소 또는 2층 이상/);
 assert.equal(run(mk('1',g,{floor:'unk',high:'unk'},"const d={...c,cond:{}};return JSON.stringify(facilityNeeds(c).rows)===JSON.stringify(facilityNeeds(d).rows)&&condMiss(c).length===1")),true);
 const L=JSON.parse(run(mk('10',['31','200','20000'],{indoor:'unk'},"return JSON.stringify(siteItems(c).filter(x=>/에 해당하면: /.test(x.hint)).map(x=>x.title+': '+x.hint))"))).join('\n');assert.match(L,/피난설비: 옥내주유취급소에 해당하면: 유도등/);assert.match(L,/경보설비: .*\n옥내주유취급소에 해당하면: 자동화재탐지설비/);
 equalExpr("sanitizeCase({...makeCase('inspection'),facility:'13',cond:{spt:'hyd',gasType:'ship',third:'w',floor:'unk',mixed:'open',bad:'<b>'}}).cond",{spt:'hyd',gasType:'ship',third:'w',floor:'unk',mixed:'open'});
});
test('경보·피난설비: 하나만 맞아도 설치하는지를 설비 이름 아래에 표시',()=>{
 const G=f=>run("fireGrades(FIRE['"+f+"'],'"+f+"')");
 for(const f of ['1','2','13'])assert.match(G(f),/자동화재탐지설비<small>지정수량의 10배 이상이고, 하나라도 맞으면 설치<\/small>/);
 for(const f of ['4','10'])assert.match(G(f),/자동화재탐지설비<small>지정수량의 10배 이상이고, 아래에 맞으면 설치<\/small>/);
 assert.match(G('10'),/유도등<small>하나라도 맞으면 설치<\/small>/);assert.equal((G('3').match(/하나라도 맞으면 생략 가능/g)||[]).length,2);
 for(let f=1;f<14;f++)if(run("!!FIRE['"+f+"']")){const h=G(String(f));assert.doesNotMatch(h,/설치하는 경우/);assert.equal((h.match(/<h4>경보설비 의무 대상이 아닌 경우<\/h4><ul class="gl"><li>지정수량의 10배 미만/g)||[]).length,f===7||f===12?0:1)}
});
test('설계도서: 경보설비를 골라 설치하는 10배 이상이면 자동화재탐지설비 선택 시 제출 안내',()=>{
 const P=/경보설비로 자동화재탐지설비를 선택하면 설계도서 제출/,h=(q,cond)=>run("(()=>{const c=makeCase('install');c.facility='2';c.samePlace='yes';c.materials=[{mid:MATERIALS.find(m=>m.name==='금속분').id,d:'500',q:'"+q+"',confirm:true}];c.cond="+JSON.stringify(cond)+";return checklist(c).find(x=>/설계도서/.test(x.title)).hint})()");
 assert.match(h(40000,{}),P);assert.doesNotMatch(h(4000,{}),P);assert.doesNotMatch(h(4000,{floor:'600'}),P);assert.doesNotMatch(h(40000,{floor:'600'}),P);assert.match(h(40000,{floor:'unk',high:'unk'}),P);
});
test('「모름」이 둘 이상: 함께 해당할 때만 달라지는 결과 표시, 하나로 알 수 있는 것은 반복하지 않음',()=>{
 const by=(f,m,d,q,cond)=>JSON.parse(run("(()=>{const c=makeCase('install');c.permitMode='permitted';c.facility='"+f+"';c.samePlace='yes';c.materials=[{mid:'"+m+"',d:'"+d+"',q:'"+q+"',confirm:true}];c.cond="+JSON.stringify(cond)+";return JSON.stringify(needsAlt(c,facilityNeeds(c)).by)})()")),two=x=>(x||[]).filter(([w])=>w.includes('이면서'));
 const t=two(by('4','31',200,4000,{surf:'unk',multi:'unk'})['경보설비']);assert.equal(t.length,1);assert.match(t[0][0],/^액표면적 40㎡ 이상 .*이면서 단층이 아닌 건축물의 탱크전용실$/);assert.equal(t[0][1],'자동화재탐지설비');
 assert.match(JSON.stringify(two(by('2','50',10,50,{desig:'unk',mixed:'unk'})['설치 제한'])),/지정과산화물은 복합용도 건축물에 저장할 수 없음/);
 assert.match(JSON.stringify(two(by('1','36',2000,200000,{hp:'unk',floor:'unk'})['소화설비'])),/연면적 600㎡ 이상","소화난이도 Ⅱ/);
 const z=by('1','34',1000,20000,{floor:'unk',high:'unk'});assert.equal(Object.values(z).flatMap(two).length,0);
});
const obj={method:'Node VM: 원천 로직·데이터·마크업 생성 테스트 (실제 화면 렌더링 아님)',results,passed:results.filter(r=>r.pass).length,total:results.length,browser:'실제 브라우저 검증은 별도 test-browser-results.json 참조'};
console.log(JSON.stringify(obj,null,2));fs.writeFileSync(path.join(root,'test-results.json'),JSON.stringify(obj,null,2));if(obj.passed!==obj.total)process.exitCode=1;

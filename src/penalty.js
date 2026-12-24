/* 위반사항별 처분 기준. 행정처분: 규칙 별표 2, 과태료: 영 별표 9(개정 조례 제14조), 벌칙: 법 제33~37조.
   test_guide.py가 금액·정지일수·형량을 법령 원문과 대조한다. */
const PENALTY_KINDS=[['행정처분','행정처분 (경고·사용정지·취소)'],['과태료','과태료'],['벌칙','벌칙 (징역·벌금)']];
const OLD_DISPOSITION={'제조소등 설치허가 취소':'행정처분','탱크시험자 등록취소':'행정처분','사용정지·기타 행정처분':'행정처분','형사벌·수사의뢰':'벌칙','미정':''};
const COUNT=['1차 위반','2차 위반','3차 이상 위반'];
const G1='제조소등',G2='안전관리대행기관',G3='탱크시험자';
const adm=(k,g,no,name,law,step,proof='',also=[],cut='')=>({k,kind:'행정처분',g,no,name,ref:law+';R:별표 2',deg:step.length>1?COUNT.slice(0,step.length):null,step,proof,also,cut});
// 과태료 단위: 만원. deg가 COUNT면 위반 횟수, 아니면 신고·신청이 늦은 정도.
const fine=(k,no,name,law,step,deg=COUNT,due='',proof='',also=[])=>({k,kind:'과태료',g:'위험물안전관리법',no,name,ref:law+';E:별표 9',deg,step,due,proof,also});
const LATE=w=>['기한이 지난 뒤 30일 이내 '+w,'기한이 지난 뒤 31일 이후 '+w,'거짓으로 '+w,w+'하지 않음'];
const crime=(k,law,name,pen)=>({k,kind:'벌칙',g:pen,name,ref:'L:'+law,deg:null,step:[pen],pen,also:[],proof:''});
const P1='1년 이하 징역 또는 1천만원 이하 벌금',P15='1,500만원 이하 벌금',P10='1천만원 이하 벌금';
const VIOLATIONS=[
adm('a1',G1,'1','변경허가를 받지 않고 위치·구조·설비 변경','L:제6조제1항·제12조제1호',['경고 또는 사용정지 15일','사용정지 60일','허가취소'],'허가 도면과 현장을 비교하고, 바뀐 부분이 규칙 별표 1의2의 변경허가 대상인지 확인',['c36-2'],'설비만 변경한 경우'),
adm('a2',G1,'2','완공검사를 받지 않고 사용','L:제9조·제12조제2호',['사용정지 15일','사용정지 60일','허가취소'],'완공검사합격확인증 교부일과 실제 사용을 시작한 날 확인',['c36-3']),
adm('a3',G1,'3','사용중지 안전조치 이행명령 불이행','L:제11조의2제3항·제12조제2호의2',['경고','허가취소'],'이행명령서와 이행기한, 안전조치 이행 여부 확인',['c36-3-2']),
adm('a4',G1,'4','수리·개조·이전 명령 위반','L:제14조제2항·제12조제3호',['사용정지 30일','사용정지 90일','허가취소'],'명령서와 이행기한, 이행한 부분과 남은 부분 확인',['c36-5'],'명령사항을 일부 이행한 경우'),
adm('a5',G1,'5','위험물안전관리자를 선임하지 않음','L:제15조제1·2항·제12조제4호',['사용정지 15일','사용정지 60일','허가취소'],'선임 이력과 해임·퇴직일, 30일 이내 재선임 여부 확인',['c36-6'],'처분 당시 안전관리자를 선임한 경우'),
adm('a6',G1,'6','안전관리자 대리자를 지정하지 않음','L:제15조제5항·제12조제5호',['사용정지 10일','사용정지 30일','허가취소'],'안전관리자가 직무를 수행하지 못한 기간과 대리자 지정 여부 확인',['c36-7'],'처분 당시 대리자를 지정한 경우'),
adm('a7',G1,'7','정기점검을 하지 않음','L:제18조제1항·제12조제6호',['사용정지 10일','사용정지 30일','허가취소'],'정기점검 대상인지, 연 1회 이상 점검한 기록이 있는지 확인',['c35-4'],'처분 당시 정기점검을 이행한 경우'),
adm('a8',G1,'8','정기검사를 받지 않음','L:제18조제3항·제12조제7호',['사용정지 10일','사용정지 30일','허가취소'],'50만 L 이상 옥외탱크인지, 정밀·중간 정기검사 시기를 넘겼는지 확인',['c35-5'],'처분 당시 정기검사를 신청한 경우'),
adm('a9',G1,'9','저장·취급기준 준수명령 위반','L:제26조·제12조제8호',['사용정지 30일','사용정지 60일','허가취소'],'준수명령서와 이행기한, 이행 여부 확인',['c36-15']),
adm('b1',G2,'1','거짓이나 부정한 방법으로 지정받음','R:제58조',['지정취소']),
adm('b2',G2,'2','탱크시험자 등록 등이 취소됨','R:제58조',['지정취소']),
adm('b3',G2,'3','다른 사람에게 지정서를 대여','R:제58조',['지정취소']),
adm('b4',G2,'4','지정기준(별표 22)에 미달','R:제58조',['업무정지 30일','업무정지 60일','지정취소']),
adm('b5',G2,'5','정당한 이유 없이 지도·감독에 따르지 않음','R:제57조제5항·제58조',['업무정지 30일','업무정지 60일','지정취소']),
adm('b6',G2,'6','변경신고를 연간 2회 이상 하지 않음','R:제57조·제58조',['경고 또는 업무정지 30일','업무정지 90일','지정취소']),
adm('b7',G2,'7','휴업·재개업 신고를 연간 2회 이상 하지 않음','R:제57조·제58조',['경고 또는 업무정지 30일','업무정지 90일','지정취소']),
adm('b8',G2,'8','안전관리 업무를 성실하게 수행하지 않음','R:제59조·제58조',['경고','업무정지 90일','지정취소']),
adm('t1',G3,'1','거짓이나 부정한 방법으로 등록','L:제16조제5항',['등록취소']),
adm('t2',G3,'2','등록 결격사유에 해당','L:제16조제4·5항',['등록취소']),
adm('t3',G3,'3','다른 사람에게 등록증을 빌려줌','L:제16조제5항',['등록취소']),
adm('t4',G3,'4','등록기준에 미달','L:제16조제2·5항',['업무정지 30일','업무정지 60일','등록취소']),
adm('t5',G3,'5','탱크안전성능시험·점검을 거짓으로 하거나 기준에 맞지 않게 함','L:제16조제5항',['업무정지 30일','업무정지 90일','등록취소'],'',['c36-9']),
fine('f1','가','승인 없이 임시저장·취급','L:제5조제2항제1호·제39조제1항제1호',[250,400,500],['기한이 지난 뒤 30일 이내 승인 신청','기한이 지난 뒤 31일 이후 승인 신청','승인을 받지 않음'],'임시저장 또는 취급 개시일의 전날','임시저장 개시일과 승인 신청일 확인'),
fine('f2','나','저장·취급 세부기준 위반','L:제5조제3항제2호·제39조제1항제2호',[250,400,500],COUNT,'','규칙 별표 18에서 어긴 기준 확인. "(중요기준)"으로 표시된 항목이면 과태료가 아니라 벌금',['c36-1']),
fine('f3','다','품명·수량·배수 변경신고 지연·거짓·미신고','L:제6조제2항·제39조제1항제3호',[250,350,500,500],LATE('신고'),'변경한 날의 1일 전날','변경한 날과 신고일 확인'),
fine('f4','라','지위승계 신고 지연·거짓·미신고','L:제10조제3항·제39조제1항제4호',[250,350,500,500],LATE('신고'),'승계일 다음날부터 계산해 30일이 되는 날','승계일(소유권 이전일 등)과 신고일 확인'),
fine('f5','마','용도폐지 신고 지연·거짓·미신고','L:제11조·제39조제1항제5호',[250,350,500,500],LATE('신고'),'폐지일 다음날부터 계산해 14일이 되는 날','폐지일과 신고일 확인'),
fine('f6','바','사용중지·재개 신고 지연·거짓·미신고','L:제11조의2제2항·제39조제1항제5호의2',[250,350,500,500],LATE('신고'),'중지 또는 재개한 날의 14일 전날','중지·재개한 날과 신고일 확인'),
fine('f7','사','안전관리자 선임신고 지연·거짓·미신고','L:제15조제3항·제39조제1항제5호',[250,350,500,500],LATE('신고'),'선임한 날의 다음날부터 계산해 14일이 되는 날','선임일과 신고일 확인'),
fine('f8','아','탱크시험자 등록사항 변경신고 지연·거짓·미신고','L:제16조제3항·제39조제1항제6호',[250,350,500,500],LATE('신고'),'변경일 다음날부터 계산해 30일이 되는 날','변경일과 신고일 확인'),
fine('f9','자','예방규정을 준수하지 않음','L:제17조제3항·제39조제1항제6호의2',[250,400,500],COUNT,'','제출된 예방규정에서 지키지 않은 조항 확인'),
fine('f10','차','정기점검 결과를 기록·보존하지 않음','L:제18조제1항·제39조제1항제7호',[250,400,500],COUNT,'','점검은 했는데 기록이 없거나 보존하지 않은 경우. 점검 자체를 하지 않았거나 거짓으로 기록했으면 벌칙',['c35-4']),
fine('f11','카','정기점검 결과 제출 지연·미제출','L:제18조제2항·제39조제1항제7호의2',[250,400,500],['기한이 지난 뒤 30일 이내 제출','기한이 지난 뒤 31일 이후 제출','제출하지 않음'],'점검일 다음날부터 계산해 30일이 되는 날','점검일과 제출일 확인'),
fine('f12','타','제조소등에서 흡연','L:제19조의2제1항·제39조제1항제7호의3',[250,400,500],COUNT,'','흡연한 장소가 지정된 흡연장소 밖인지 확인'),
fine('f13','파','금연구역 관련 시정명령 불이행','L:제19조의2제3항·제39조제1항제7호의4',[250,400,500],COUNT,'','시정명령서와 이행기한, 이행 여부 확인'),
fine('f14','하','위험물 운반 세부기준 위반','L:제20조제1항제2호·제39조제1항제8호',[250,400,500],COUNT,'','규칙 별표 19에서 어긴 기준 확인. "(중요기준)"으로 표시된 항목이면 벌금',['c37-4']),
fine('f15','거','위험물 운송기준 위반','L:제21조제3항·제39조제1항제9호',[250,400,500],COUNT,'','규칙 별표 21의 운송 시 준수사항 확인'),
{...fine('o1','','임시저장 안전관리책임자를 지정하지 않음','N:제14조·제10조',[50,100,200],COUNT,'','감독자 직위의 책임자 지정 여부 확인'),ref:'N:제14조·제10조',g:'경기도 조례 (2027. 2. 17. 이후)',from:'2027-02-17'},
{...fine('o2','','임시저장·취급 기준 위반','N:제14조·제10조',[50,100,200],COUNT,'','규칙의 저장·취급 기준에서 어긴 사항 확인'),ref:'N:제14조·제10조',g:'경기도 조례 (2027. 2. 17. 이후)',from:'2027-02-17'},
crime('c33-1','제33조제1항','위험물을 유출·방출·확산시켜 위험을 발생시킴','1년 이상 10년 이하 징역'),
crime('c33-2a','제33조제2항','위험물을 유출·방출·확산시켜 사람을 다치게 함','무기 또는 3년 이상 징역'),
crime('c33-2b','제33조제2항','위험물을 유출·방출·확산시켜 사람을 사망하게 함','무기 또는 5년 이상 징역'),
crime('c34-1','제34조제1항','업무상 과실로 유출·방출·확산','7년 이하 금고 또는 7천만원 이하 벌금'),
crime('c34-2','제34조제2항','업무상 과실로 사람을 사상에 이르게 함','10년 이하 징역·금고 또는 1억원 이하 벌금'),
crime('c34-2-1','제34조의2','설치허가 없이 제조소등 설치','5년 이하 징역 또는 1억원 이하 벌금'),
crime('c34-3-1','제34조의3','저장소·제조소등이 아닌 장소에서 지정수량 이상 저장·취급','3년 이하 징역 또는 3천만원 이하 벌금'),
crime('c35-3','제35조제3호','탱크시험자로 등록하지 않고 업무 수행',P1),
crime('c35-4','제35조제4호','정기점검을 하지 않거나 점검기록을 거짓 작성',P1),
crime('c35-5','제35조제5호','정기검사를 받지 않음',P1),
crime('c35-6','제35조제6호','자체소방대를 두지 않음',P1),
crime('c35-7','제35조제7호','검사받지 않은 운반용기 사용·유통',P1),
crime('c35-8','제35조제8호','보고·자료제출 명령 위반, 출입·검사·수거 거부·방해·기피',P1),
crime('c35-9','제35조제9호','긴급 사용정지·제한 명령 위반',P1),
crime('c36-1','제36조제1호','저장·취급 중요기준 위반',P15),
crime('c36-2','제36조제2호','변경허가를 받지 않고 변경',P15),
crime('c36-3','제36조제3호','완공검사를 받지 않고 저장·취급',P15),
crime('c36-3-2','제36조제3호의2','사용중지 안전조치 이행명령 불이행',P15),
crime('c36-4','제36조제4호','사용정지명령 위반',P15),
crime('c36-5','제36조제5호','수리·개조·이전 명령 불이행',P15),
crime('c36-6','제36조제6호','안전관리자를 선임하지 않음',P15),
crime('c36-7','제36조제7호','대리자를 지정하지 않음',P15),
crime('c36-8','제36조제8호','탱크시험자 업무정지명령 위반',P15),
crime('c36-9','제36조제9호','탱크시험·점검을 거짓으로 하거나 증명서류를 거짓 교부',P15),
crime('c36-10','제36조제10호','예방규정을 제출하지 않거나 변경명령 위반',P15),
crime('c36-11','제36조제11호','이동탱크 정지지시 거부, 자격증·신원 확인 불응',P15),
crime('c36-12','제36조제12호','탱크시험자의 보고·자료제출 위반, 조사·검사 거부',P15),
crime('c36-13','제36조제13호','탱크시험자 감독상 명령 불이행',P15),
crime('c36-14','제36조제14호','무허가장소 위험물 조치명령 불이행',P15),
crime('c36-15','제36조제15호','저장·취급기준 준수명령 또는 응급조치명령 위반',P15),
crime('c37-1','제37조제1호','안전관리자가 안전관리와 감독을 하지 않음',P10),
crime('c37-2','제37조제2호','안전관리자·대리자 참여 없이 위험물 취급',P10),
crime('c37-3','제37조제3호','변경한 예방규정을 제출하지 않음',P10),
crime('c37-4','제37조제4호','위험물 운반 중요기준 위반',P10),
crime('c37-4-2','제37조제4호의2','요건을 갖추지 않은 위험물운반자',P10),
crime('c37-5','제37조제5호','위험물운송자 자격·운송책임자 규정 위반',P10),
crime('c37-6','제37조제6호','검사 중 업무방해 또는 비밀누설(관계공무원)',P10)
];
const violation=k=>VIOLATIONS.find(v=>v.k===k);
const violationsFor=c=>VIOLATIONS.filter(v=>v.kind===c.disposition&&(!v.from||(c.basis||TODAY())>=v.from));
const manwon=n=>num(n)+'만원';
// 선택한 위반·차수의 처분 결과. 고르지 않았으면 null.
function penaltyResult(c){
 const V=violation(c.violation);if(!V||V.kind!==c.disposition)return null;
 const i=V.deg?Number(c.degree)-1:0,ok=!V.deg||Number.isInteger(i)&&i>=0&&i<V.step.length,v=ok?V.step[i]:null;
 const text=!ok?'':V.kind==='과태료'?'과태료 '+manwon(v):v,days=ok&&V.kind==='행정처분'?Number((String(v).match(/정지 (\d+)일/)||[])[1]||0):0;
 return {V,ok,text,days,won:ok&&V.kind==='과태료'?v:0,degree:V.deg&&ok?V.deg[i]:'',cancel:ok&&/취소/.test(String(v)),table:V.deg?V.deg.map((d,j)=>d+' '+(V.kind==='과태료'?manwon(V.step[j]):V.step[j])).join(' / '):''};
}
// 사용정지에 갈음하는 과징금(법 제13조, 규칙 별표 3의2). 매출액을 모르면 허가수량(배수) 기준 1일 금액 × 정지일수.
const SURCHARGE={store:[50,100,1000,10000,100000],use:[30,100,500,1000,2000],won:[30000,100000,400000,600000,800000,1000000]};
function surcharge(c,days){
 const N=dutyRatio(c).total;if(!c.facility||N===null||!days)return null;
 const a=['1','10','11','12','13'].includes(c.facility)?SURCHARGE.use:SURCHARGE.store,i=a.findIndex(n=>cmp(N,integer(n))<=0),day=SURCHARGE.won[i<0?5:i];
 return {day,total:Math.min(day*days,200000000),N};
}
function surchargeText(c,R){
 const s=surcharge(c,R.days),base='이용자에게 심한 불편을 주거나 공익을 해칠 우려가 있으면 사용정지 대신 2억원 이하 과징금 가능.';
 return base+(s?'\n허가수량 기준: '+prettyNumber(fmt(s.N,2))+'배, 1일 '+won(s.day)+' × '+R.days+'일 = '+won(s.total)+'(자가발전·자가난방은 절반)':'\n시설 유형과 허가 배수를 입력하면 금액이 계산됩니다.')+'\n매출액 기준: 1일 평균매출액 × '+R.days+'일 × 0.0574';
}
const alsoText=V=>{const a=V.kind==='벌칙'?VIOLATIONS.filter(x=>x.also.includes(V.k)).map(x=>x.kind+' · '+x.name+': '+x.deg.map((d,i)=>d+' '+(x.kind==='과태료'?manwon(x.step[i]):x.step[i])).join(' / ')):V.also.map(k=>{const x=violation(k);return '벌칙 · '+x.name+': '+x.pen+'(법 '+x.ref.slice(2)+')'});return a.join('\n')};
function cutText(c,R){
 const V=R.V;
 if(V.kind==='과태료'&&V.g!=='위험물안전관리법')return '조례에 따로 정한 감경 기준 없음';
 if(V.kind==='과태료')return '위반 정도·시정 여부 등을 고려해 2분의 1까지 감경 가능'+(R.ok?'('+manwon(R.won)+' → '+manwon(R.won/2)+')':'')+'\n고의·중과실이 없는 소상공인은 100분의 70까지 감경 가능'+(R.ok?'('+manwon(R.won)+' → '+manwon(R.won*3/10)+')':'')+'\n두 감경은 함께 적용할 수 없고, 과태료 체납자는 제외';
 const a=[];
 if(R.days)a.push(V.g===G1&&!V.cut?'처리규정 제13조의2가 정한 경감 사유에 없는 위반':V.g===G1&&![10,15,30].includes(R.days)?'처리규정 제13조의2의 경감 일수는 10일·15일·30일 처분에만 있음':V.g===G1?V.cut+': '+R.days+'일 → '+({10:5,15:8,30:15})[R.days]+'일로 경감(처리규정 제13조의2)\n최근 1년 안에 같은 위반으로 처분받았거나 사고를 일으킨 위반은 경감 불가':'동기·내용·결과 등을 고려해 기간의 2분의 1 범위에서 감경 가능('+R.days+'일 → '+Math.ceil(R.days/2)+'일)');
 if(/경고 또는/.test(R.text))a.push(V.k==='a1'?'경고는 변경한 상태가 기술기준에 맞을 때만 가능':'');
 if(R.cancel)a.push(V.g===G1?'허가취소의 감경 폭은 별표 2에 정해져 있지 않음':['1','2','3'].includes(V.no)?'이 사유의 취소는 감경 대상에서 제외':'취소는 6개월 업무정지로 감경 가능');
 a.push('위반이 둘 이상이면 무거운 기준을 적용하고, 같은 종류의 정지끼리는 2분의 1까지 가중 가능');
 return a.filter(Boolean).join('\n');
}
// 위반사항에 맞는 체크리스트. 위반을 고르기 전에는 공통 항목(TASKS)을 그대로 쓴다.
function penaltyItems(c,base){
 const R=penaltyResult(c);if(!R)return base;
 const V=R.V,a=[],put=(t,ref,h,k='I')=>{if(h!==null)a.push({...I(t,ref,k),h})},same=w=>base.find(x=>x.title.startsWith(w)),keep=(w,h)=>{const x=same(w);if(x&&h!==null)a.push({...x,h})};
 put('처분 기준',V.ref,(R.ok?(R.degree?R.degree+': ':'')+R.text:'위반 차수 또는 신고 상태를 선택하면 표시됩니다.')+(R.table?'\n전체: '+R.table:''));
 keep('위반 발생일',V.proof||'위반한 날, 행위자, 사실과 증거자료 확보');
 if(V.due)put('신고·신청 기한 확인',V.ref,'기한: '+V.due);
 keep('행위 당시','위반한 날에 시행 중이던 법령으로 판단. 기준일 '+(validDate(c.basis)?kday(c.basis):'미입력'));
 if(V.kind==='벌칙'){
  put('양벌규정','L:제38조',['c33-1'].includes(V.k)?'업무와 관련한 위반이면 법인·개인에게도 5천만원 이하 벌금(상당한 주의·감독을 했으면 제외)':V.k.startsWith('c33-2')?'업무와 관련한 위반이면 법인·개인에게도 1억원 이하 벌금(상당한 주의·감독을 했으면 제외)':'업무와 관련한 위반이면 법인·개인에게도 해당 조문의 벌금형(상당한 주의·감독을 했으면 제외)');
  put('같은 위반으로 함께 할 조치','P:제13조',alsoText(V)||null);
  put('입건 및 사건 처리','P:제13조','위법사항을 확인하면 형사입건과 과태료, 행정명령 중 해당하는 조치를 모두 병행');
  return a;
 }
 if(V.deg&&V.deg[0]===COUNT[0])put('위반 차수 확인',V.ref,(V.kind==='과태료'?'최근 1년':'최근 2년')+'간 같은 위반으로 받은 처분 횟수로 계산. 처분받은 날과 그 뒤 다시 적발된 날을 기준으로 판단');
 put('가중·감경',V.ref+(V.g===G1?';P:제13조의2':''),cutText(c,R));
 if(V.g===G1&&R.days)put('과징금으로 대신할 수 있는지','L:제13조;R:제26조·별표 3의2',surchargeText(c,R));
 put('같은 위반으로 함께 할 조치','P:제13조',alsoText(V)||null);
 if(V.kind==='과태료'){
  put('사전통지와 의견제출',V.ref,'과태료 금액과 이유를 미리 알리고 10일 이상 의견제출 기회 부여(질서위반행위규제법 제16조)\n의견제출 기한 안에 자진 납부하면 100분의 20까지 감경 가능(같은 법 제18조)');
  put('부과 통지와 이의제기',V.ref,'부과 통지를 받은 날부터 60일 이내에 이의제기할 수 있음을 안내(같은 법 제20조)\n위반이 끝난 날부터 5년이 지나면 부과할 수 없음(같은 법 제19조)');
 }else{
  keep('사전통지',!R.ok?'차수를 선택하면 청문 대상인지 표시됩니다.':R.cancel?'청문 대상('+R.text+'). 청문 시작 10일 전까지 통지':'청문 대상 아님. 처분 내용과 근거를 미리 알리고 의견제출 기한은 10일 이상');
  keep('처분 이유','문서로 처분하고 근거와 이유 제시. 행정심판·행정소송 제기 가능 여부, 절차와 기간 안내');
 }
 keep('이행 확인',V.kind==='과태료'?'부과·납부 결과와 시정 여부를 소방민원정보시스템에 기록':R.days?'정지기간이 끝날 때까지 위반이 계속되면 다시 정지 처분. 정지기간 중 새 위반은 만료일 다음날부터 처분':'처분 결과를 소방민원정보시스템에 기록');
 return a;
}
// 기본 정보 단계: 처분 종류 → 위반사항 → 차수(신고 상태) → 결과
function penaltyFields(c){
 const opts=violationsFor(c),groups=[...new Set(opts.map(v=>v.g))],V=violation(c.violation),R=penaltyResult(c);
 return select('disposition','1. 처분 종류',c.disposition,PENALTY_KINDS)+
 (c.disposition?'<label class="field wide">2. 위반사항<select data-field="violation"><option value="">선택하세요</option>'+groups.map(g=>'<optgroup label="'+esc(g)+'">'+opts.filter(v=>v.g===g).map(v=>'<option value="'+v.k+'" '+(v.k===c.violation?'selected':'')+'>'+esc(v.name)+'</option>').join('')+'</optgroup>').join('')+'</select></label>':'')+
 (R&&V.deg?select('degree',V.deg[0]===COUNT[0]?'3. 위반 차수 (최근 '+(V.kind==='과태료'?'1':'2')+'년)':'3. 신고·신청 상태',c.degree,V.deg.map((d,i)=>[String(i+1),d])):'')+
 (R&&V.g===G1&&R.days?select('facility','제조소등 유형 (과징금 계산용)',c.facility,FACILITIES.map(x=>[x.id,x.name]))+(c.facility&&!c.materials.length?field('manualRatio','허가 지정수량 배수',c.manualRatio||'','text','inputmode="decimal" maxlength="20" placeholder="예: 200"'):''):'');
}
function penaltyBox(c){
 const R=penaltyResult(c);if(!R)return note(c.disposition?'위반사항을 선택하면 처분 기준이 표시됩니다.':'처분 종류를 먼저 선택하세요.');
 const s=R.V.g===G1&&R.days?surcharge(c,R.days):null,also=alsoText(R.V);
 return '<div class="date-result penalty"><span class="result-eyebrow">'+esc(R.V.name+(R.degree?' · '+R.degree:''))+'</span><div class="bigvalue">'+esc(R.ok?R.text:'차수를 선택하세요')+'</div>'+
 (R.table?'<p>전체 기준: '+esc(R.table)+'</p>':'')+(R.V.due?'<p>기한: '+esc(R.V.due)+'</p>':'')+(s?'<p>과징금으로 대신하면 '+esc(won(s.total))+' (1일 '+esc(won(s.day))+' × '+R.days+'일)</p>':'')+(also?'<p>함께 검토: '+esc(also).replace(/\n/g,'<br>')+'</p>':'')+
 (hintStale(R.V.ref,lawDate(c))?'<p><strong>개정된 조문이 있어 원문을 먼저 확인하세요. 위 내용은 개정 전 기준입니다.</strong></p>':'')+'<p>'+refs(R.V.ref)+'</p></div>';
}
const penaltySummary=c=>{const R=penaltyResult(c);return R?R.V.kind+' · '+R.V.name+(R.degree?' · '+R.degree:'')+(R.ok?' → '+R.text:''):'미선택'};
// ----- 검토 업무별로 시설 단계에 보여 줄 것 -----
const TASK_DUTY={install:['technology','tankGround','tankBasic'],change:['technology','tankGround','tankBasic'],complete:['tankGround','tankBasic'],tanktest:['tankGround','tankBasic'],usepart:[],quantity:[],manager:['manager','education'],prevention:['prevention','evaluation'],periodic:['periodic','regular','structure'],brigade:['brigade']};
const TASK_NEEDS=['install','change','complete','usepart','quantity'],TASK_MAIN=['manager','prevention','periodic','brigade'];
const inTask=c=>c.id!=='standalone'&&!!TASK_DUTY[c.task];
const TASK_FIELDS={permitMode:['manager'],buried:['periodic','complete'],gen:['install','change','complete','prevention','periodic','brigade'],liquid:['install','change','complete','tanktest','quantity','periodic'],siteIV:['brigade']};
const showField=(c,k)=>!inTask(c)||TASK_FIELDS[k].includes(c.task);
function taskDutyRows(c){
 return legalDuties(c).filter(d=>TASK_DUTY[c.task].includes(d.id)&&(d.status!=='no'||TASK_MAIN.includes(c.task))).map(d=>{
  if(d.id!=='tankBasic')return {...d,label:DUTY_TEXT[d.status]};
  const own=TANK_FAC.includes(c.facility),X=hintContext(c);
  return {...d,name:'탱크안전성능검사',why:TASK_HINTS.tanktest[0][1](X),status:own?'yes':d.status,label:!own?'탱크가 있으면 대상':c.task==='change'?'탱크를 바꾸면 대상':'대상'};
 }).filter((d,i,a)=>d.id!=='tankGround'||!a.some(x=>x.id==='tankBasic'));
}

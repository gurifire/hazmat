// Verified legal rules, Korean calendar and public official form sources.
// Calendar dates are UTC internally; all entered dates/times are Korea civil time.
const HOLIDAY_URLS=[
 ['2026년 월력요항','https://www.kasa.go.kr/prog/bbsArticle/BBSMSTR_000000000010/view.do?bbsId=BBSMSTR_000000000010&nttId=B000000001860Pe2zT3'],
 ['2027년 월력요항 (노동절·제헌절 포함)','https://www.kasa.go.kr/bbs/BBSMSTR_000000000018/B000000003234Li6nD2.do'],
 ['2027년 월력요항 보도자료','https://www.kasa.go.kr/prog/plcyBrf/brief/kor/sub01_01_04/view.do?plcyBrfNo=431']
];
const HOLIDAYS={
 '2026-01-01':'신정','2026-02-16':'설 연휴','2026-02-17':'설날','2026-02-18':'설 연휴','2026-03-01':'삼일절','2026-03-02':'대체공휴일','2026-05-01':'노동절','2026-05-05':'어린이날','2026-05-24':'부처님오신날','2026-05-25':'대체공휴일','2026-06-03':'전국동시지방선거','2026-06-06':'현충일','2026-07-17':'제헌절','2026-08-15':'광복절','2026-08-17':'대체공휴일','2026-09-24':'추석 연휴','2026-09-25':'추석','2026-09-26':'추석 연휴','2026-10-03':'개천절','2026-10-05':'대체공휴일','2026-10-09':'한글날','2026-12-25':'성탄절',
 '2027-01-01':'신정','2027-02-06':'설 연휴','2027-02-07':'설날','2027-02-08':'설 연휴','2027-02-09':'대체공휴일','2027-03-01':'삼일절','2027-05-01':'노동절','2027-05-03':'대체공휴일','2027-05-05':'어린이날','2027-05-13':'부처님오신날','2027-06-06':'현충일','2027-07-17':'제헌절','2027-07-19':'대체공휴일','2027-08-15':'광복절','2027-08-16':'대체공휴일','2027-09-14':'추석 연휴','2027-09-15':'추석','2027-09-16':'추석 연휴','2027-10-03':'개천절','2027-10-04':'대체공휴일','2027-10-09':'한글날','2027-10-11':'대체공휴일','2027-12-25':'성탄절','2027-12-27':'대체공휴일',
 // 2028년: 월력요항 공표 전. 현행 규정·음력 환산으로 계산한 추정값.
 '2028-01-01':'신정','2028-01-26':'설 연휴','2028-01-27':'설날','2028-01-28':'설 연휴','2028-03-01':'삼일절','2028-04-12':'국회의원선거','2028-05-01':'노동절','2028-05-02':'부처님오신날','2028-05-05':'어린이날','2028-06-06':'현충일','2028-07-17':'제헌절','2028-08-15':'광복절','2028-10-02':'추석 연휴','2028-10-03':'추석·개천절','2028-10-04':'추석 연휴','2028-10-05':'대체공휴일','2028-10-09':'한글날','2028-12-25':'성탄절'
};
const CAL_YEARS=['2026','2027','2028'],CAL_ESTIMATED=['2028'];
const calNote=date=>CAL_ESTIMATED.includes(String(date||'').slice(0,4))?'2028년 공휴일은 공식 월력요항 공표 전 추정값입니다. 확정 후 다시 확인하세요.':'';
const FORM=form=>{const m=form.match(/제(\d+)호(?:의(\d+))?서식/);return annexUrl('R','서식',m[1]+(m[2]?'의'+m[2]:''))};
const proc=(task,id,label,days,form,detail='')=>({task,id,label,days,source:'시행규칙 '+form,url:FORM(form),detail});
const PROCESS=[
 proc('install','installNormal','설치허가 · 일반',5,'별지 제1호서식','기술검토서 미첨부'),
 proc('install','installTech','설치허가 · 기술검토서 첨부',3,'별지 제1호서식','이송취급소 제외'),
 proc('install','installTransfer','이송취급소 설치허가',5,'별지 제2호서식'),
 proc('change','changeNormal','변경허가 · 일반',4,'별지 제16호서식','기술검토서 미첨부'),
 proc('change','changeTech','변경허가 · 기술검토서 첨부',3,'별지 제16호서식','이송취급소 제외'),
 proc('change','changeTransfer','이송취급소 변경허가',4,'별지 제17호서식'),
 proc('tanktest','tankBasic','탱크 충수·수압·기밀검사',4,'별지 제20호서식'),
 proc('tanktest','tankLong','탱크 기초·지반 / 용접부 / 암반탐상검사','actual10','별지 제20호서식','실제검사기간 + 10일'),
 proc('tanktest','tankDouble','이중벽탱크검사','actual5','별지 제20호서식','실제검사기간 + 5일'),
 proc('complete','complete','전부·부분 완공검사',5,'별지 제22호서식'),
 proc('usepart','usepart','가사용 승인 (별도 신청)',4,'별지 제27호서식'),
 proc('quantity','quantity','품명·수량·지정수량배수 변경신고',1,'별지 제19호서식'),
 proc('succession','succession','설치자 지위승계 신고',0,'별지 제28호서식'),
 proc('closure','closure','용도폐지 신고',5,'별지 제29호서식'),
 proc('pause','pause','사용 중지 신고',3,'별지 제29호의2서식'),
 proc('resume','resume','사용 재개 신고',3,'별지 제29호의2서식'),
 proc('manager','manager','안전관리자 선임 신고',0,'별지 제32호서식'),
 proc('prevention','prevention','예방규정 제정·변경 제출',5,'별지 제39호서식'),
 {task:'temporary',id:'temporary',label:'임시저장·취급 승인',days:null,source:'경기도 조례 제11조(종전) / 제10조(개정) 및 관서 민원편람',detail:'관서 적용 처리기간을 확인하여 직접 입력'},
 {task:'tempchange',id:'tempchange',label:'임시승인 변경·재신청',days:null,source:'관서 민원편람 / 승인 유형 확인'},
 {task:'small',id:'small',label:'지정수량 미만·소량위험물',days:null,source:'조례·관서 민원사무 적용여부 확인'},
 {task:'periodic',id:'periodic',label:'정기점검 결과 제출 (관서 처리기간 확인)',days:null,source:'개별 검사 유형 및 관서 민원편람 확인'},
 proc('periodic','periodicChange','정기검사 시기 변경승인',5,'별지 제45호서식'),
 {id:'manual',label:'기타 민원 (근거 확인 후 직접 입력)',days:null,source:'담당자가 확인한 공식 민원편람·서식'}
];
const filingDays=(i,date)=>Number(i)===7?1:val('dl.'+Number(i),date);
const filingText=(i,date)=>{const n=filingDays(i,date);return ['변경 예정일 '+n+'일 전까지','승계일부터 '+n+'일 이내','폐지일부터 '+n+'일 이내','중지·재개 예정일 '+n+'일 전까지','해임·퇴직일부터 '+n+'일 이내','선임일부터 '+n+'일 이내','정기점검일부터 '+n+'일 이내','사용 시작 전까지'][Number(i)]||''};
const TASK_EVENT={quantity:'0',succession:'1',closure:'2',pause:'3',resume:'3',manager:'5',periodic:'6',prevention:'7'};
function holidayExtras(raw){return String(raw||'').split(/[\s,;]+/).filter(Boolean)}
function calendarCheck(date,extra=''){if(!validDate(date))return {error:'유효한 날짜를 입력하세요.'};if(!CAL_YEARS.includes(date.slice(0,4)))return {error:'2026~2028년 밖의 공휴일 자료가 없어 계산하지 않습니다.'};const w=new Date(date+'T00:00:00Z').getUTCDay();const h=HOLIDAYS[date]||(holidayExtras(extra).includes(date)?'추가 휴일':'');return {closed:w===0||w===6||!!h,name:h||(w===0?'일요일':w===6?'토요일':'')}}
function extrasValid(s){return holidayExtras(s).every(validDate)}
function filingCalc(index,date,midnight=false,extra=''){
 const d=DEADLINES[Number(index)];if(index===''||!d||!validDate(date))return {error:'업무와 기준일을 입력하세요.'};if(!extrasValid(extra))return {error:'추가 휴일은 YYYY-MM-DD 형식으로 입력하세요.'};
 const prior=d[1]<0,term=filingDays(index,date)*(prior?-1:1);let base=dayAdd(date,term-(prior?0:midnight?1:0)),result=base,skipped=[];
 // Prospective lead-time: never roll forward through the legally required lead time.
 for(let i=0;i<30;i++){const h=calendarCheck(result,extra);if(h.error)return {error:h.error,base};if(!h.closed)return {event:date,date:result,base,prior,skipped,rule:filingText(index,date),ref:d[2],midnight:!!midnight};skipped.push(result+' '+h.name);result=dayAdd(result,prior?-1:1)}
 return {error:'연속 휴일 범위 확인 필요',base};
}
function validReceipt(s){return typeof s==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(s)&&validDate(s.slice(0,10))&&Number(s.slice(11,13))<24&&Number(s.slice(14,16))<60}
function hm(m){return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}
function processingCalc(receipt,days,extra='',opts={}){
 if(!validReceipt(receipt))return {error:'정식 접수 일시를 입력하세요.'};if(!Number.isInteger(days)||days<0||days>365)return {error:'공식 처리기간을 확인하세요.'};if(!extrasValid(extra))return {error:'추가 휴일 입력 형식을 확인하세요.'};
 let date=receipt.slice(0,10),min=Number(receipt.slice(11,13))*60+Number(receipt.slice(14,16)),skipped=[];
 let remaining=days===0?180:days<=5?days*480:days;const hourly=days<=5;
 // Approved adjustment is not automatically inferred from calendar dates; user enters verified net exclusions/extension in same unit.
 let delta=Number(opts.adjust||0);
 if(!Number.isInteger(delta)||delta<0||delta>3650)return {error:'확인된 제외·연장량을 올바르게 입력하세요.'};
 if(hourly)remaining+=delta*60;else remaining+=delta;
 if(remaining>3660)return {error:'계산 범위 초과'};
 for(let i=0;i<1500;i++,date=dayAdd(date,1),min=0){
  const h=calendarCheck(date,extra);if(h.error)return {error:h.error};
  if(h.closed){skipped.push(date+' '+h.name);continue}
  if(!hourly){remaining--;if(remaining===0)return {date,time:'',hourly,skipped,days,adjust:delta};continue}
  for(const [a,b] of [[540,720],[780,1080]]){let from=Math.max(min,a);if(from>=b)continue;let available=b-from;if(remaining<=available)return {date,time:hm(from+remaining),hourly,skipped,days,adjust:delta};remaining-=available}
 }
 return {error:'계산 범위를 초과하였습니다.'};
}
function defaultProc(task,facility=''){if(task==='install'||task==='change'){if(facility==='12')return task+'Transfer';return ''}const list=PROCESS.filter(p=>p.task===task);return list.length===1?list[0].id:''}
const procDays=(p,date)=>LAW_BASE.values['proc.'+p.id]?val('proc.'+p.id,date):p.days;
function procedureDays(p,manual,actual,date){if(!p)return null;if(typeof p.days==='string'){let n=Number(actual),add=p.days==='actual10'?10:5;return /^\d{1,3}$/.test(String(actual))&&n>=1&&n+add<=365?n+add:null}if(p.days!==null)return procDays(p,date);return /^\d{1,3}$/.test(String(manual))&&Number(manual)>=0&&Number(manual)<=365?Number(manual):null}
function processLabel(p,date){return !p?'조건 선택 필요':p.days===0?'즉시 (3근무시간)':typeof p.days==='number'?'유기 · '+procDays(p,date)+'일':p.days==='actual10'?'유기 · 실제검사기간 + 10일':p.days==='actual5'?'유기 · 실제검사기간 + 5일':'공식 기간 확인 필요'}
function selectedProc(o,task){let p=PROCESS.find(x=>x.id===o.procId&&(!task||x.task===task));if(!p&&task&&o.procId===undefined)p=PROCESS.find(x=>x.id===defaultProc(task,o.facility));if(p&&task&&['install','change'].includes(task)){if(o.facility==='12')p=PROCESS.find(x=>x.id===task+'Transfer');else if(p.id.endsWith('Transfer'))p=null;}return p}
function processResult(o,task){const p=selectedProc(o,task);const days=procedureDays(p,o.manualDays,o.actualDays,String(o.receipt||'').slice(0,10));
 if(!p)return {error:'민원 세부 유형을 선택하세요.'};
 if(typeof p.days==='string'&&days===null)return {error:p.detail+' — 관서에서 공식 확인한 실제검사기간(일)을 입력하세요.'};
 if(days===null)return {error:'처리기간 공식 근거 확인 후 직접 입력하세요.'};
 if(p.days===null&&!String(o.manualRef||'').trim())return {error:'직접 입력한 처리기간의 공식 근거를 기재하세요.'};
 return processingCalc(o.receipt||'',days,o.holidays||'',{adjust:o.adjust||0});
}
function processDate(o,task){const r=processResult(o,task);return r.date?r.date+(r.time?' '+r.time:''):'';
}

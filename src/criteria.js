/* V1.3: 업무·시설·물질·배수·적용 조례에 따른 검토 항목.
   세부 항목은 법정 원문 검토용 질문으로 구성. 수치·준용·특례는 원문과 실제 조건을 대조.
   D=법정서류, C=조건부 기준, I=실무 확인. */
const TECH_ITEMS={
 '1':['보호대상과 안전거리(예외·완화 조건 포함)','제조소 주위의 보유공지','건축물의 벽·기둥·보·바닥·지붕 및 출입구','위험물 유출 방지·집유·배수','채광·조명·환기 및 가연성 증기 배출','위험물 취급설비 구조와 누설 방지','취급탱크의 구조·용량 및 안전장치','배관 재료·강도·접합 및 밸브','정전기 제거·피뢰·전기설비','가열·가압 설비 및 비상 안전장치','표지·게시판·금연표지'],
 '2':['저장창고와 인접 보호대상 간 안전거리 및 예외','저장창고별 지정수량 배수·구조에 따른 보유공지 및 동일 부지 특례','표지·게시판·금연표지','저장창고의 독립성·층수·처마높이 및 면적 제한','벽·기둥·보·바닥·지붕의 방화구조 및 방화구획','출입구·창·방화문·유리 등 개구부','액상 위험물 바닥의 침투·집유 방지 및 배수','채광·조명·환기 및 가연성 증기 배출설비','전기설비·정전기 대책 및 피뢰 적용 여부','선반 구조·고정 및 적재 안전','위험물 품명·수량·창고 구조별 별도 기준(특수·다층·고인화점 등)'],
 '3':['주변 보호대상 안전거리 및 보호대상별 특례','탱크별 보유공지와 탱크 간 이격','표지·게시판·금연표지','탱크 용량·형식·강도 및 재료','탱크 기초·지반·침하·내진 안정성','충수·수압 등 해당 탱크 검사 및 증빙','부식방지 및 탱크 외면 보호','통기관·안전장치 및 액면계','주입구·펌프설비·밸브·배관','방유제·유출 방지와 배수','전기설비·접지·피뢰','탱크 규모·물성에 따른 특수 기준 및 방호설비'],
 '4':['단층 또는 그 외 건축물의 탱크전용실 해당 구분','탱크 용량·수량 및 상호 간격·벽과의 간격','표지·게시판·금연표지','탱크 강도·구조·충수 또는 수압검사','탱크 고정·부식방지','통기관 또는 안전장치 및 액면계','주입구·펌프·배관·밸브','전용실의 벽·기둥·바닥·천장 및 출입구 방화구조','유출 방지·바닥 구조·턱 또는 집유설비','채광·조명·환기 및 증기 배출','전기설비와 건축물 유형별 특례'],
 '5':['탱크실 설치 또는 법정 예외에 해당하는 매설구조','탱크 용량·재질·강도·기밀 및 검사 결과','기초·고정 및 부상 방지','상부 하중 보호 및 배치','누설검지관 또는 이중벽 누설감지설비','외면 부식방지','통기관·안전장치·액면계','주입구·배관 연결 및 밸브','표지·게시판·특수 구조별 기준'],
 '6':['설치 장소·공지와 실외/실내 조건','탱크 수량·용량 제한','탱크 구조·강도·충수 등 검사','기초·고정 및 외면 보호','통기관·주입구·액면계와 배관','누출·유출 방지','표지·게시판'],
 '7':['이동저장탱크의 구조·재료·강도 및 용량','탱크실·칸막이·방파판 등 적용 구조','탱크 시험과 기밀·누설 여부','안전장치·맨홀·측면/상부 보호설비','주입구·배출구·밸브·배관 및 호스','차량과 탱크의 고정·하중 및 안정성','상치장소의 위치·구조 및 이격','위험물 표지·게시판 및 용도별 표시'],
 '8':['옥외저장소 허용 품명·성상 및 저장 형태(용기/덩어리 상태 등)','침수·재해 우려 및 견고한 지반·배수','용기 저장 시 저장구역의 경계표시','용기 저장 시 최대수량에 따른 별표 11 보유공지 표 및 예외','표지·게시판·금연표지','선반 사용 시 불연재료·고정·하중에 대한 안정성','용기 저장·적재 및 햇빛 방호의 적용 기준','덩어리 상태의 황 등 해당 저장형태의 별도 기준','보호대상과의 안전거리 및 예외'],
 '9':['암반탱크의 지질·암반 및 저장공동 적합성','저장 용량·시설 배치 및 보호대상','수막·수봉 및 기밀·누설 방지','탱크 구조와 연결 배관·접근설비','계측·감시·환기 및 안전장치','검사 및 특수 기술기준'],
 '10':['주유공지·급유공지 및 경계·출입 제한','건축물 위치·용도·방화구획','전용탱크·주입구 및 배관','고정주유·급유설비 위치와 구조','포장·배수·유분리 및 유출 방지','전기·환기설비와 특수 주유취급소 기준','표지·게시판'],
 '11':['판매취급소 종류와 취급 품명·수량','판매실·저장실 위치 및 구획','건축구조 및 출입구 방화설비','위험물 용기·진열·선반의 안전성','환기·채광·조명 및 유출 방지','표지·게시판'],
 '12':['이송 경로 및 배관의 위치·이격','배관 재질·내압·접합 및 부식 방지','매설·횡단·노출부 보호','압력감시장치·누설검지 및 안전장치','이송 중지·긴급차단과 비상조치','이송시설 검사 및 해당 특례'],
 '13':['일반취급소 취급 공정 및 별표 16 특례 유형','안전거리·보유공지 및 특례 적용 여부','건축물 구조·방화구획·개구부','취급설비·저장/취급탱크 및 배관','유출방지·집유·환기·배출과 전기설비','안전장치·접지·피뢰 및 표지']
};
const TEMP_TECH_IDS=['2','3','4','7','8'];
// TECH_ITEMS와 같은 순서: 각 항목의 기준이 있는 별표 안의 위치(여러 곳은 |). 화면 근거에만 쓰고 기록 id는 바꾸지 않는다.
const FAC_SPOT={
 '1':['Ⅰ','Ⅱ','Ⅳ','Ⅳ제6호|Ⅶ','Ⅴ|Ⅵ','Ⅷ제1·2호','Ⅸ','Ⅹ','Ⅷ제6·7호','Ⅷ제3·4호','Ⅲ'],
 '2':['Ⅰ제1호','Ⅰ제2호','Ⅰ제3호','Ⅰ제4~6호','Ⅰ제7·8호','Ⅰ제9·10호','Ⅰ제11·12호','Ⅰ제14호','Ⅰ제15·16호','Ⅰ제13호',''],
 '3':['Ⅰ','Ⅱ','Ⅲ','Ⅵ제1호','Ⅵ제3호|Ⅳ|Ⅴ','Ⅵ제1호','Ⅵ제5·6호','Ⅵ제7·8호','Ⅵ제9~11호|Ⅵ제15호','Ⅸ','Ⅵ제16·17호','Ⅵ제20호|ⅩⅠ'],
 '4':['Ⅰ제1호가목|Ⅰ제2호','Ⅰ제1호나·라목','Ⅰ제1호다목','Ⅰ제1호마목','Ⅰ제1호바목','Ⅰ제1호사·아목','Ⅰ제1호자·차·파목','Ⅰ제1호거·너·더·러목','Ⅰ제1호머·버목','Ⅰ제1호서목','Ⅰ제1호어목'],
 '5':['Ⅰ제1호','Ⅰ제6호','Ⅰ제3호','Ⅰ제2·4호','Ⅰ제15호|Ⅱ','Ⅰ제7호','Ⅰ제8·9호|Ⅰ제17호','Ⅰ제10호|Ⅰ제13호','Ⅰ제5호'],
 '6':['제1호|제4호','제2호|제5호','제6호','제4호|제7호','제8호','','제3호'],
 '7':['Ⅱ제1호|Ⅱ제5호','Ⅱ제2·3호','Ⅱ제1호나목','Ⅱ제3·4호','Ⅲ|Ⅳ|Ⅶ','Ⅷ제1호','Ⅰ','Ⅴ'],
 '8':['Ⅰ','Ⅰ제1호나목|Ⅲ','Ⅰ제1호다목','Ⅰ제1호라목','Ⅰ제1호마목','Ⅰ제1호바목','Ⅰ제1호사목|Ⅲ','Ⅰ제2호','Ⅰ제1호가목'],
 '9':['Ⅰ제1호','Ⅰ제1호','Ⅰ제2호','Ⅴ|Ⅵ제2호','Ⅱ|Ⅲ|Ⅵ제2호','Ⅰ'],
 '10':['Ⅰ제1호','Ⅴ|Ⅵ제1호','Ⅲ|ⅩⅡ','Ⅳ제3·4호','Ⅰ제2호','Ⅸ','Ⅱ'],
 '11':['Ⅰ','Ⅰ제1호가·자목','Ⅰ제1호다·라·마·바·사목|Ⅰ제2호','Ⅰ','Ⅰ제1호자목','Ⅰ제1호나목'],
 '12':['Ⅰ|Ⅲ제1호','Ⅱ|Ⅳ제5호','Ⅲ','Ⅳ제7호|Ⅳ제9·10호|Ⅳ제13호','Ⅳ제11호','Ⅳ제6호|Ⅴ'],
 '13':['Ⅰ제2호','Ⅰ제1호','Ⅰ제1호','Ⅰ제1호','Ⅰ제1호','Ⅰ제1호']};
// 일반취급소가 준용하는 별표 4의 위치
const SPOT13=['','Ⅰ|Ⅱ','Ⅳ','Ⅸ|Ⅹ','Ⅳ제6호|Ⅴ|Ⅵ','Ⅷ제4호|Ⅷ제6·7호|Ⅲ'];
const USE_SPOT={'2':'Ⅲ제4호|Ⅲ제7호','3':'Ⅲ제9·10호','4':'Ⅲ제9호','5':'Ⅲ제9호','7':'Ⅲ제15호|Ⅳ제5호아목','8':'Ⅲ제17호','10':'Ⅳ제5호가목','11':'Ⅳ제5호바목','12':'Ⅳ제5호사목'};
function criterion(title,ref,kind='C'){return I(title,ref,kind)}
const tempNote=c=>note('보유공지·경계표시·소화기는 조례를 적용합니다. 위험물관리법 시행규칙 별표 기준 대신 임시승인 · 조례 기준 항목으로 확인하세요.')+'<div class="refs">'+refs(era(c)==='개정'?'N:제10조제3항':'O:제11조제3항')+'</div>';
function facilityItems(c){
 const x=f(c.facility);if(!x)return [];
 const ref='R:별표 '+x.annex, rule='R:제'+x.article+'조', temp=isTemp(c)||c.permitMode==='temp', ord=era(c)==='개정'?'N:제10조':'O:제11조제3항제2호';
 const baseRef=temp?ref+';'+ord:ref;
 let titles=TECH_ITEMS[x.id]||x.items;
 // 특정 업무에는 전체 신규설치 기준을 일률적으로 요구하지 않는다.
 if(c.task==='quantity'){
   return [criterion(x.name+'의 변경 후 품명·성상·수량에 따른 저장/취급 가능 여부',baseRef),
     criterion('변경된 수량·품명에 따라 공지·구조·안전설비 변경이 필요한지 확인',baseRef),
     criterion('변경 전후 소화설비·경보설비 적용 기준 변화 여부','R:별표 17')];
 }
 if(c.task==='tanktest'){
   // 옥외저장소·판매취급소·이송취급소 별표에는 탱크 기준이 없다.
   return [...(['8','11','12'].includes(c.facility)?[]:[criterion('선택 시설의 탱크 구조·재료·용량 및 검사 적용 기준',baseRef)]),
     criterion('검사 종류에 해당하는 시험방법·면제·판정 기준','L:제8조;R:제12~18조')];
 }
 if(c.task==='usepart'){
   return [criterion('가사용 부분의 시설·설비와 공사구역 분리 및 안전성',baseRef+';R:제21조'),
     criterion('가사용 범위에 필요한 소화·경보·피난설비의 사용 가능 상태','R:별표 17;R:제21조')];
 }
 let a=titles.map(t=>criterion(t,baseRef));
 if(temp&&x.id==='7'){
   a=a.filter(x=>!x.title.includes('상치장소'));
   a.unshift(criterion('컨테이너식 이동저장탱크 구조 해당 여부 및 차량·탱크 체결·이동식 고정 기준',baseRef));
   a.push(criterion('컨테이너식 특례에 따른 별표 10 적용·제외 규정과 상치장소 기준 적용 여부',baseRef));
 }
 if(temp&&x.id==='8'){
   a[0]=criterion('임시 옥외저장소의 허용 품명: 시행령 별표 2 제7호와 적용 조례의 제한 범위 확인','E:별표 2;'+baseRef);
 }
 // 임시저장에서 공지·경계표시·소화기는 조례가 따로 정하므로 준용 기준에서 뺀다(TEMP_NOTE로 안내).
 if(isTemp(c))a=a.filter(v=>!/보유공지|저장구역의 경계표시/.test(v.title));
 a.push(criterion(temp?'해당 저장소의 소화·경보·피난설비 추가 적용 여부(조례의 소화기 의무와 구분)':'품명·규모·시설형태별 소화·경보·피난설비 적용 기준','R:별표 17;R:제41~43조'));
 if(!temp)a.push(criterion('해당 시설의 실제 저장·취급 기준 및 준용·특례','R:별표 18;R:제49조'));
 return a;
}
// 개정 조례 제10조의 항·호. 기록 id가 바뀌지 않도록 화면에 보이는 근거에만 붙인다.
const TEMP_N=[['승인 신청서 및 관할','제1항'],['위치도','제1항'],['임시적 장소','제3항제1호'],['공공 안전','제2항제2호'],['배수별 공지','제3항제3호'],['경계표시','제3항제3호'],['적응성 있는 소화기','제3항제5호'],['대형소화기','제3항제6호'],['지시·감독','제4항'],['재난 발생','제4항'],['대리자 지정','제5항'],['실제 위험물','제6항'],['승인 표시','제2항']];
function tempItems(c){
 const revised=era(c)==='개정',k=revised?'N':'O',ar=revised?'제10조':'제11조',ref=k+':'+ar, r=ratio(c);
 const o=(n)=>revised?ref:ref+n;
 let a=[
 I('임시저장·취급 승인 신청서 및 관할 확인',o('제1항'),'D'),
 I(revised?'위치도·위험물 배치도 첨부':'종전 별지 제1호 신청서 첨부란 확인(위치도·배치도는 해당 시 검토자료)',o('제1항'),revised?'D':'I'),
 I('허가시설 외 임시 승인 대상인지, 동일 장소 최대 저장·취급량이 지정수량 이상인지 확인','L:제5조제2항'),
 I('임시적 장소·목적 및 신청기간 '+val('temp',lawDate(c))+'일 이내 확인','L:제5조제2항;'+o('제3항제1호')),
 I('공공 안전 및 인접 환경에 대한 재해 방지 검토',o('제2항')),
 I('임시 저장·취급 장소 주위의 배수별 공지 확보(저장소 별표 보유공지와 구분)',o('제3항제3호')),
 I(revised?'임시 장소의 경계표시·방화시설 기준 확인':'높이 1.5m 이상 방화벽·철책·울타리 등 경계표시 확인',o('제3항제3호')),
 I(revised?'임시 장소의 적응성 있는 소화기 비치 기준(종류·능력단위·수량)':'적응성 있는 능력단위 3단위 이상 소화기 2개 이상 비치',o('제3항제4호')+';R:별표 17'),
 I('감독자 직위의 안전관리책임자 지정 및 작업 지시·감독',o('제4항')),
 I('재난 발생 시 응급조치·소방관서 연락 및 취급일지 작성',o('제4항')),
 I(revised?'안전관리책임자 부재 시 대리자 지정 및 대행기간 기준 원문 확인':'안전관리책임자 부재 시 대리자 지정 및 대행기간 30일 이내',o('제5항'),'C'),
 I('실제 위험물 저장·취급 기준 대조',o('제6항')+';R:별표 18'),
 I(revised?'승인 표시 신청서 사본 통보 및 기록':'승인 적합 인정 시 별지 제2호 신고증명서 교부 및 기록',o('제2항')),
 ];
 if(revised||!r.ok||cmp(r.total,integer(100))>=0)
  a.splice(8,0,I(revised?'대형소화기 등 규모별 추가 비치 기준 및 적용 여부 원문 확인':'지정수량 100배 이상: 적응성 대형소화기 추가 및 전체 방사범위 확보',o('제3항제5호')+';R:별표 17','C'));
 if(revised){
  a.push(I(c.facility==='7'?'반복승인 제한: 컨테이너식 이동탱크 예외 해당 여부 확인':'반복승인 제한 및 이전 승인기간 확인',ref+'제2항','C'));
  if(c.extension==='yes'||c.basis>=REV&&c.start&&c.start<REV)a.push(I('기존 승인·진행 중 신청의 경과조치 적용 확인','N:부칙','C'));
 }else if(c.extension==='yes')a.push(I('기존 승인기간·조건과 다시 신청하는 범위 확인',ref+'제2항','C'));
 if(c.start&&periodEnd(c)&&c.start<REV&&periodEnd(c)>=REV)a.push(I('조례 시행일을 가로지르는 기존 승인·신청의 경과조치','N:부칙','C'));
 if(revised)a=a.map(v=>{const p=TEMP_N.find(x=>v.title.includes(x[0]))?.[1];return p?{...v,nx:p}:v});
 return a;
}
// 공통적인 내부 경고를 의무적 확인 항목으로 반복 생성하지 않으며, 조건별 불필요 항목을 줄인다.
function taskItems(c,t){
 let a=t.items.slice();
 if(isMinor(c))return minorItems(c);
 if(isTemp(c)&&era(c)==='미정')return [I('법령 적용 기준일을 먼저 선택하세요','L:제4·5조','I')];
 if(isTemp(c))return tempItems(c);
 if(c.task==='enforce')return penaltyItems(c,a);
 if(c.task==='quantity')a=a.filter(x=>!x.title.includes('시설별 저장 가능'));
 if(c.task==='tanktest')a=a.filter(x=>!x.title.includes('검사 시점'));
 if(c.task==='prevention'){
   const d=legalDuties(c).find(x=>x.id==='prevention');
   if(d?.status!=='yes')return [I('예방규정 대상 확인: '+(d?.why||'시설 유형 및 허가 배수 확인'),'E:제15조','C')];
   a=a.filter(x=>!x.title.includes('자체소방대 및 이송취급소'));
   if(c.facility==='12')a.push(I('이송취급소에 해당하는 예방규정 항목 확인','R:제63조제1항','C'));
   if(dutyStatus(c,'brigade')==='yes')a.push(I('자체소방대 조직·활동계획에 관한 예방규정 항목','R:제63조제1항','C'));
   if(dutyStatus(c,'evaluation')==='yes')a.push(I('예방규정 이행실태 평가 대상 및 기록 확인','L:제17조제4항;E:제15조제2항','C'));
 }
 if(c.task==='periodic'){
   const ds=legalDuties(c),period=ds.find(x=>x.id==='periodic'),reg=ds.find(x=>x.id==='regular');
   a=[I('정기점검·정기검사 대상 구분 및 허가대장 확인','E:제16·17조')];
   if(period?.status==='yes')a.push(I('정기점검 자격자·연 1회 이상 점검·점검표 확인','R:제64·66·67조'),I('정기점검 기록 보존 및 점검일부터 30일 이내 결과 제출','L:제18조;R:제68조'));
   if(reg?.status==='yes')a.push(I('특정·준특정 옥외탱크 구조안전점검 적용시기·기록','R:제65조'),I('정밀·중간 정기검사 이력과 적용시기·검사결과 확인','R:제70~72조'));
   if(period?.status==='yes'||reg?.status==='yes')a.push(I('검사·점검 지적사항 및 안전조치 확인','L:제14·18조'));
   if(!period||period.status==='unknown'||reg?.status==='unknown')a.push(I('미확정 대상: 허가 배수·액체 최대수량·매설 취급탱크 등 해당 조건 확인','E:제16·17조','C'));
 }
 if(c.task==='manager'&&dutyStatus(c,'manager')!=='yes')return [I('안전관리자 선임 대상 여부 확인','L:제15조','C')];
 if(c.task==='brigade'){
   if(dutyStatus(c,'brigade')!=='yes')return [I('동일 사업소의 제4류 적격 시설군 배수·제외 유형 확인','E:제18조;R:제73조','C')];
   if(c.facility!=='13')a=a.filter(x=>!x.title.includes('일반취급소 제외'));
 }
 if(c.task==='inspection'){
   const rows={
     manager:['안전관리자 선임 신고·자격 및 직무수행 확인','L:제15조;E:제13조'],
     prevention:['예방규정 제출 및 현장 이행 여부','L:제17조;R:제63조'],
     periodic:['연 1회 이상 정기점검, 점검표 기록·보존 및 결과 제출 이력','L:제18조;R:제64·68조'],
     regular:['정기검사(정밀·중간) 검사 이력과 기한 준수 여부','E:제17조;R:제70조'],
     structure:['특정·준특정 옥외탱크 구조안전점검 이력','R:제65조'],
     evaluation:['예방규정 이행실태 평가 실시 여부 및 결과 확인(평가대상)','L:제17조제4항;E:제15조제2항'],
     brigade:['자체소방대 편성·장비 및 배치 유지','E:제18조·별표 8;R:제73~75조'],
     education:['안전교육 대상자 자격·교육 이력','L:제28조;R:별표 24'],
     transport:['위험물운송자 자격·운송기준 준수 상태','L:제21조;R:별표 21'],
     tempManager:['임시승인 안전관리책임자 및 관리기록','L:제5조제2항'],
     tempPeriod:['임시저장 승인 기간·승인조건 준수','L:제5조제2항']
   };
   for(const d of legalDuties(c).filter(d=>d.status==='yes')){const r=rows[d.id];if(r)a.push(I(r[0],r[1],'C'))}
   const unresolved=legalDuties(c).filter(d=>d.held);
   if(unresolved.length)a.push(I('개정된 법정대상 원문 확인: '+unresolved.map(d=>d.name).join(' / '),'E:제15~18조','C'));
 }
 return a;
}
function checklist(c){
 const t=T(c.task);if(!t)return [];
 if(isSite(c))return siteItems(c).filter(a=>!a.deep||siteMarked(c.checks[a.id]));
 return withUnk(c,taskList);
}
function taskList(c){
 const t=T(c.task);
 let groups=[];
 groups.push(['task',isTemp(c)?'임시승인 · 조례 기준':c.task==='enforce'&&violation(c.violation)?violation(c.violation).name:isMinor(c)?'지정수량 미만 · 조례 기준':'업무별 검토',(isTemp(c)&&era(c)==='미정'?[]:mixCheck(c)).concat(taskItems(c,t))]);
 if(t.facility&&c.facility&&(!isTemp(c)||era(c)!=='미정')&&['install','change','complete','inspection','temporary','tanktest','usepart','quantity'].includes(c.task)){
   const x=f(c.facility),title=(isTemp(c)?'준용 저장소 기준 · ':c.task==='change'?'변경 범위의 시설기준 · ':'시설 기준 · ')+(x?.name||'');
   groups.push(['facility',title,facilityItems(c)]);
 }
 // Stable keys are derived from the criterion's content, not its position.
 // Prevent old index-based completions being assigned to a different criterion.
 const D=lawDate(c);groups=groups.map(([id,label,items])=>[id,label,items.map(v=>({...v,title:termTitle(v.title,D)}))]);
 const changed=[];for(const [,,items] of groups)for(const v of items)for(const s of String(v.ref||'').split(';')){const [k,...q]=s.split(':');if(LAW[k])for(const p of refParts(q.join(':')))for(const x of changesOf(k,lawPart(p)))if(x.ef<=D&&x.kind!=='wording'&&!changed.includes(x))changed.push(x)}
 if(changed.length)groups.unshift(['law','개정 확인',changed.map(x=>I(LAW[x.law].name+' '+x.part+' ('+kday(x.ef)+' 시행): '+changeSummary(x),x.law+':'+x.part,'C'))]);
 // 항목 id는 원래 제목으로 만들어 저장된 확인 기록이 이어진다. 답 표시·제외는 그 다음에 한다(hints.js).
 return applyHints(c,groups.flatMap(([id,label,items])=>items.map(v=>({...v,id:criterionKey(id,v),group:label,gid:id})))).map(v=>({...v,title:v.title.replace(/(?<!위험물관리법 )시행령 (?=제\d|별표)/g,'위험물관리법 시행령 ')}));
}
// 항목 문구 속 법정기한을 기준일의 값으로 바꾼다.
const TERM_TITLES=[['dl.0',/(예정일 )\d+(일 전까지 신고 여부)/,x=>!/중지|재개/.test(x)],['dl.1',/(승계일부터 )\d+(일)/],['dl.2',/(폐지일부터 )\d+(일)/],['dl.3',/((?:중지|재개) 예정일 )\d+(일 전)/],['dl.4',/(해임·퇴직일부터 )\d+(일)/],['dl.5',/(선임일부터 )\d+(일)/],['dl.6',/(보존 및 (?:점검일부터 )?)\d+(일 이내)/]];
function termTitle(t,D){for(const [k,re,ok] of TERM_TITLES)if(re.test(t)&&(!ok||ok(t)))return t.replace(re,(_,a,b)=>a+val(k,D)+b);return t}
// 법 이름을 붙이기 전의 글로 id를 만들어 저장된 기록이 이어지게 한다.
function criterionKey(group,v){let h=2166136261;for(const ch of (v.title.replace(/위험물관리법 (?=시행령 제15조제1항에 열거)/,'')+'|'+v.ref+'|'+v.kind)){h^=ch.codePointAt(0);h=Math.imul(h,16777619)}return group+':'+(h>>>0).toString(36)}

// --- 법정대상 판단: 법 제14·15·17~21·28조, 영 제15~18·20조, 규칙 제64·65·68·70·73조.
// 별도 입력한 허가대장 최대배수는 품목이 비어 있을 때만 이용. 단순 실제 재고량으로 비대상 판정 금지.
const DUTY_FIELDS=['facility','manualRatio','liquid','buried','gen','siteIV','permitMode'];
function dutyRatio(c){const r=ratio(c);if(r.ok)return {total:r.total,r,source:'품목별 최대수량 합산'};const m=dec(c.manualRatio||'');if(!c.materials?.length&&c.samePlace!=='no'&&m)return {total:m,r:null,source:'허가대장 확인 배수'};return {total:null,r:null,source:'최대 지정수량 배수 미확인'}}
function yesAt(total,n){return total===null?'unknown':cmp(total,integer(n))>=0?'yes':'no'}
const DUTY_TEXT={yes:'대상',no:'비대상',unknown:'조건 입력',conditional:'조건 입력'},dutyText=d=>d.held?'원문 확인':DUTY_TEXT[d.status];
// 판정에 필요한데 아직 넣지 않은 조건
function dutyMiss(c,ds=legalDuties(c)){
 const out=new Set(),dr=dutyRatio(c);
 for(const d of ds){if(d.held||!['unknown','conditional'].includes(d.status))continue;
  if(d.id==='manager'){if(c.permitMode==='unknown')out.add('시설 운영·허가 구분')}
  else if(d.id==='education'){}
  else if(dr.total===null)out.add('최대수량');
  else if(d.id==='prevention'||d.id==='evaluation')out.add('일반취급소 취급형태');
  else if(d.id==='periodic')out.add('지하 매설 취급탱크 여부');
  else if(d.id==='brigade')out.add(c.facility==='13'&&(!c.gen||c.gen==='unknown')?'일반취급소 취급형태':'사업소 제4류 합계 배수');
  else if(d.id==='tankBasic'&&condRaw(c,'tank')==='unk'){}
  else if(d.id==='tankBasic')out.add('지정수량 이상인 액체위험물 취급탱크');
  else out.add('탱크 1기 용량')}
 return [...out]}
function resultDuty(id,name,status,why,ref,task='',action=''){return {id,name,status,why,ref,task,action}}
// 정기검사·기술검토·기초지반검사는 탱크 1기 용량으로 판단한다. value=확인된 1기 용량, upper=1기가 넘을 수 없는 상한(품목 합계).
function liquidVolume(c,dr){
 const manual=dec(c.liquid||'');
 if(manual)return {value:manual,upper:manual,source:'직접 확인한 탱크 1기 용량'};
 if(c.liquid)return {value:null,upper:null,source:'직접 확인 용량 입력값 오류 · 수정 필요'};
 if(dr.r&&dr.r.items.every(i=>i.m.units==='L')){
  const sum=dr.r.items.reduce((a,i)=>add(a,dec(i.q)),integer(0));
  return dr.r.items.length===1?{value:sum,upper:sum,source:'품목 1개를 탱크 1기로 본 용량'}:{value:null,upper:sum,source:'품목 '+dr.r.items.length+'개 합계 '+prettyNumber(fmt(sum))+' L · 탱크 1기 용량 확인 필요'};
 }
 return {value:null,upper:null,source:'탱크 1기 용량을 넣으면 자동 판정'};
}
function volumeAt(l,n){return l.value?yesAt(l.value,n):l.upper&&cmp(l.upper,integer(n))<0?'no':'unknown'}
function facilityIVRatio(dr){return dr.r?dr.r.items.filter(i=>i.m.group==='제4류').reduce((a,i)=>add(a,i.v),integer(0)):null}
function preventionDuty(c,id,dr){
 const D=lawDate(c),v=k=>val('prevent.'+k,D);
 if(!f(id))return ['unknown','시설 유형을 선택하세요.'];
 if(id==='9'||id==='12')return ['yes','시설 유형 자체가 해당합니다.'];
 const n=['1','2','3','8','13'].includes(id)?v(id):0;
 if(!n)return ['no','위험물관리법 시행령 제15조제1항에 열거된 시설 유형이 아닙니다.'];
 let st=yesAt(dr.total,n);
 if(st==='unknown')return [st,'지정수량 '+n+'배 이상이면 대상. 허가대장의 최대수량을 넣으면 자동 판정'];
 if(st==='no')return [st,n+'배 미만 (확인한 최대수량 기준)'];
 if(id!=='13')return ['yes',n+'배 이상 기준 충족'];
 // 일반취급소 예외는 품명·수량 요건과 공정 요건을 각각 확인.
 if(cmp(dr.total,integer(v('exMax')))>0)return ['yes',n+'배 이상이며 '+v('exMax')+'배 초과로 단서 예외 미충족'];
 if(['other','hydraulic','mine'].includes(c.gen)||c.gen==='no')return ['yes',n+'배 이상이며 단서의 취급형태 예외에 해당하지 않음'];
 if(dr.r){
  const all4=dr.r.items.every(i=>i.m.group==='제4류'&&!i.m.name.includes('특수인화물'));
  const limited=dr.r.items.filter(i=>i.m.name.includes('제1석유류')||i.m.name.includes('알코올류')).reduce((a,i)=>add(a,i.v),integer(0));
  if(!all4||cmp(limited,integer(v('exLimited')))>0)return ['yes',n+'배 이상이며 단서의 품명·수량 요건 미충족'];
  if(['burner','fill'].includes(c.gen)||c.gen==='yes')return ['no','제4류·수량 제한 및 지정 취급형태 예외 충족(원문 확인)'];
  return ['unknown','품명·배수 요건 충족 · 일반취급소의 취급형태 예외 확인 필요'];
 }
 return ['unknown',n+'~'+v('exMax')+'배 구간: 제4류 품명·제1석유류/알코올류 배수와 취급형태 예외 확인 필요'];
}
// 개정으로 조문 구조가 바뀐 의무는 시행일부터 자동 판정하지 않는다.
function legalDuties(c,facId=c.facility){const D=lawDate(c);return legalDutiesRaw(c,facId).map(d=>({...d,why:plainRatio(d.why)})).map(d=>{const h=holdsFor(d.ref,D);return h.length&&['yes','no'].includes(d.status)&&d.id!=='maintenance'?{...d,status:'unknown',held:true,why:'개정으로 판정 보류: '+holdText(h)+'. 원문을 확인하세요. (개정 전 기준으로는 '+DUTY_TEXT[d.status]+')'}:d})}
function legalDutiesRaw(c,facId=c.facility){
 const x=f(facId);if(!x||isIllegal(c)||isSmall(c))return [];
 const D=lawDate(c),V=k=>val(k,D),temp=isTemp(c)||c.permitMode==='temp',dr=dutyRatio(c);
 if(temp)return [resultDuty('tempManager','임시저장 안전관리책임자','yes','조례에 따른 감독자 직위 책임자 지정·대리자 및 취급일지 관리',era({...c,basis:c.basis||TODAY()})==='개정'?'N:제10조':'O:제11조제4·5항','temporary'),resultDuty('tempPeriod','임시저장 승인기간','yes',V('temp')+'일 이내, 반복승인 및 경과조치 확인','L:제5조제2항','temporary'),resultDuty('tempStorage','선택 저장소 준용기준','yes',x.name+' 기준 및 적용 조례 확인','R:별표 '+x.annex,'temporary')];
 const out=[],p=preventionDuty(c,facId,dr),l=liquidVolume(c,dr);
 const perm=c.permitMode||'permitted';
 const manager=facId==='7'||perm==='exempt'?'no':perm==='unknown'?'unknown':'yes';
 out.push(resultDuty('manager','위험물안전관리자 선임',manager,facId==='7'?'이동탱크저장소는 선임 의무 제외':perm==='exempt'?'위험물관리법 제6조제3항 허가 제외 시설로 입력함':perm==='unknown'?'위험물관리법 제6조제3항의 허가 제외 여부 확인':'허가 제조소등 기준 · 해임/퇴직 후 '+V('dl.4')+'일 이내 재선임, 선임 후 '+V('dl.5')+'일 이내 신고. 자격은 위험물관리법 시행령 별표 6 확인','L:제15조;E:제13조·별표 6','manager'));
 out.push(resultDuty('prevention','예방규정 작성·제출',p[0],p[1]+(p[0]==='yes'?' · 사용을 시작하기 전에 제출':''),'L:제17조;E:제15조','prevention'));
 let period=p[0],reason=p[1];
 if(['5','7'].includes(facId)){period='yes';reason='지하탱크저장소 또는 이동탱크저장소는 시설 유형 자체가 대상';}
 else if(['1','10','13'].includes(facId)){
  if(c.buried==='yes'){period='yes';reason='지하 매설 취급탱크가 있는 제조소·주유취급소·일반취급소';}
  else if(p[0]==='yes'){period='yes';reason='예방규정 대상 제조소등에 해당';}
  else if(c.buried!=='no'){period='unknown';reason='지하에 묻힌 취급탱크가 있'+(p[0]==='unknown'?'거나 예방규정 대상이면':'으면')+' 대상. 시설 조건을 넣으면 자동 판정';}
 }else if(p[0]==='yes')reason='예방규정 대상 제조소등에 해당';
 out.push(resultDuty('periodic','정기점검 및 결과 제출',period,reason+(period==='yes'?' · 연 1회 이상 점검, 점검일부터 '+V('dl.6')+'일 이내 결과 제출(일반 기록 3년 보존)':''),'E:제15조·제16조;L:제18조제1·2항;R:제64·68·69조','periodic'));
 const reg=facId==='3'?volumeAt(l,V('regular')):'no';
 const regWhy=facId!=='3'?num(V('regular'))+'L 이상 액체위험물 옥외탱크저장소에 해당하지 않음':reg==='unknown'?l.source+' · '+num(V('regular'))+'L 이상이면 대상':l.source+(l.value?' '+prettyNumber(fmt(l.value))+'L':'')+' · '+num(V('regular'))+'L '+(reg==='yes'?'이상':'미만');
 out.push(resultDuty('regular','정기검사',reg,regWhy+(reg==='yes'?' · 중간 4년, 정밀 최초 12년·최근 정밀검사 후 11년 이내(지정 시기·특례 확인)':''),'E:제17조;L:제18조제3항;R:제70조','periodic'));
 if(facId==='3')out.push(resultDuty('structure','특정·준특정 옥외탱크 구조안전점검',reg,regWhy+(reg==='yes'?' · 최초 12년, 최근 정밀검사 후 11년, 인정된 안전조치 13년 등 적용 시기 및 기록 보존 25년/30년 확인':''),'R:제65조·제68조','periodic'));
 const evaluation=p[0]==='no'||(dr.total!==null&&cmp(dr.total,integer(V('evaluation')))<0)?'no':p[0]==='yes'&&dr.total!==null?yesAt(dr.total,V('evaluation')):'unknown';
 out.push(resultDuty('evaluation','예방규정 이행실태 평가',evaluation,p[0]==='no'?'예방규정 대상이 아님':({no:'예방규정 대상 중 지정수량 '+num(V('evaluation'))+'배 이상만 평가 대상',yes:'예방규정 대상이며 지정수량 '+num(V('evaluation'))+'배 이상'})[evaluation]||'예방규정 대상 중 지정수량 '+num(V('evaluation'))+'배 이상이면 평가 대상','L:제17조제4항;E:제15조제2항','prevention'));
 if(['1','3','13'].includes(facId)){
  const local=facilityIVRatio(dr);
  const site=dec(c.siteIV||''),limit=facId==='3'?V('brigadeTank'):V('brigade'),excluded=facId==='13'&&['burner','fill','hydraulic','mine'].includes(c.gen);
  let b='unknown',why='같은 사업소의 해당 시설 제4류 합계가 지정수량 '+limit.toLocaleString('ko-KR')+'배 이상이면 대상';
  if(facId==='13'&&(!c.gen||c.gen==='unknown')&&(site||local&&cmp(local,integer(limit))>=0))why+=' · 일반취급소 제외 유형 확인';
  else if(site!==null&&local&&cmp(site,local)<0&&!excluded){why+=' · 사업소 합계가 현재 시설 제4류 배수보다 작아 재확인';}
  else if(site!==null){b=yesAt(site,limit);why='입력한 적격 시설군 사업소 합계 '+fmt(site)+'배 · 기준 '+limit.toLocaleString('ko-KR')+'배';}
  else if(!excluded&&local&&cmp(local,integer(limit))>=0){b='yes';why='현재 시설 제4류 배수 '+fmt(local)+'배가 이미 기준 충족(사업소 전체와 예외 확인)';}
  else if(!excluded&&!site&&local&&cmp(local,integer(limit))<0){b='no';why='이 시설만으로는 대상 아님(기준 제4류 '+limit.toLocaleString('ko-KR')+'배). 같은 사업소에 다른 시설이 있으면 합계 배수를 넣으세요';}
  else if(excluded)why='선택한 일반취급소는 자체소방대 산정 제외 유형 · 사업소 다른 적격 시설은 별도 합산';
  out.push(resultDuty('brigade','자체소방대 (사업소 단위)',b,why,'L:제19조;E:제18조·별표 8;R:제73조','brigade'));
 }
 out.push(resultDuty('education','안전교육',facId==='7'?'yes':manager==='yes'?'yes':'conditional',facId==='7'?'위험물운송자 교육대상·자격 확인':manager==='yes'?'선임된 안전관리자 실무교육: 선임 후 6개월 이내, 이후 2년마다 1회(교육이력·특례 확인)':'실제 안전관리자·운반자·운송자 등 교육 대상 직무 확인','L:제28조;E:제20조;R:별표 24','education'));
 if(facId==='7')out.push(resultDuty('transport','위험물운송자 자격·운송기준','yes','위험물 국가기술자격이나 운송자 교육수료증이 있는 사람이 운송. 알킬알루미늄·알킬리튬(함유 포함)은 운송책임자의 감독·지원도 필요','L:제20조제2항·제21조;E:제19조;R:별표 21','education'));
 // Installation-related duties, shown separately from ongoing duties.
 const technology=facId==='9'?'yes':facId==='3'?volumeAt(l,V('techTank')):['1','13'].includes(facId)?yesAt(dr.total,V('techRatio')):'no';
 out.push(resultDuty('technology','설치·변경허가 기술원 기술검토',technology,(facId==='9'?'암반탱크저장소':facId==='3'?'옥외탱크저장소 저장용량 '+num(V('techTank'))+'L 이상 기준(허가도면 용량 확인)':['1','13'].includes(facId)?'제조소·일반취급소 '+num(V('techRatio'))+'배 이상 기준':'위험물관리법 시행령 제6조제2항제3호 열거 시설 아님')+' · 보수 등 부분변경 고시 특례 확인','E:제6조제2항제3호','install'));
 if(facId==='3'){
   const big=volumeAt(l,V('tankGround'));
   out.push(resultDuty('tankGround','탱크안전성능검사: 기초·지반 및 용접부',big,'개별 액체위험물탱크 용량 '+num(V('tankGround'))+'L 이상 기준(허가도면 용량과 변경공사 예외 확인)','L:제8조;E:제8조·별표 4','tanktest'));
 }
 if(['3','4','5','6','7','9','1','10','13'].includes(facId))out.push(resultDuty('tankBasic','탱크안전성능검사: 충수·수압 등',TANK_FAC.includes(facId)?'yes':condOf(c,'tank')==='yes'?'yes':condOf(c,'tank')==='no'?'no':'conditional',facId==='9'?'암반탱크검사 대상 · 기타 검사 종류 확인':condOf(c,'tank')==='no'?'지정수량 이상인 액체위험물 취급탱크가 없음':'액체위험물탱크를 설치하거나 변경할 때 대상. 완공검사를 받기 전에 검사받음','E:제8·9조;R:제12~18조','tanktest'));
 out.push(resultDuty('maintenance','시설 유지관리·저장취급기준','yes','선택 시설의 기술기준 및 소화·경보·피난설비 유지관리, 저장취급기준 준수','L:제14조;R:별표 '+x.annex+';R:별표 17·18','inspection'));
 return out;
}
function dutyStatus(c,id){return legalDuties(c).find(d=>d.id===id)?.status||'unknown'}
function eligibleEvents(c){
 const task=c.task;
 if(['quantity','succession','closure','pause','resume'].includes(task))return [TASK_EVENT[task]];
 if(task==='manager')return dutyStatus(c,'manager')==='yes'?['4','5']:[];
 if(task==='periodic')return dutyStatus(c,'periodic')==='yes'?['6']:[];
 if(task==='prevention')return dutyStatus(c,'prevention')==='yes'?['7']:[];
 if(task==='inspection'){
  let a=[];if(dutyStatus(c,'manager')==='yes')a.push('4','5');if(dutyStatus(c,'periodic')==='yes')a.push('6');if(dutyStatus(c,'prevention')==='yes')a.push('7');return a;
 }return [];
}
function caseProcessOptions(c){return PROCESS.filter(p=>p.task===c.task).filter(p=>{
 if(['install','change'].includes(c.task))return c.facility==='12'?p.id.endsWith('Transfer'):!p.id.endsWith('Transfer');
 if(c.task==='periodic')return p.id==='periodicChange'?dutyStatus(c,'regular')==='yes':dutyStatus(c,'periodic')==='yes';
 if(c.task==='manager')return dutyStatus(c,'manager')==='yes';
 if(c.task==='prevention')return dutyStatus(c,'prevention')==='yes';
 return true;
})}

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
 '8':['옥외저장소 허용 품명·성상 및 저장 형태(용기/덩어리 상태 등)','침수·재해 우려 및 견고한 지반·배수','용기 저장 시 저장구역의 경계표시','용기 저장 시 최대수량에 따른 별표 11 보유공지 표 및 예외','표지·게시판·금연표지','선반 사용 시 불연재료·고정·하중에 대한 안정성','용기 저장·적재 및 햇빛 방호의 적용 기준','덩어리 상태의 황 등 해당 저장형태의 별도 기준'],
 '9':['암반탱크의 지질·암반 및 저장공동 적합성','저장 용량·시설 배치 및 보호대상','수막·수봉 및 기밀·누설 방지','탱크 구조와 연결 배관·접근설비','계측·감시·환기 및 안전장치','검사 및 특수 기술기준'],
 '10':['주유공지·급유공지 및 경계·출입 제한','건축물 위치·용도·방화구획','전용탱크·주입구 및 배관','고정주유·급유설비 위치와 구조','포장·배수·유분리 및 유출 방지','전기·환기설비와 특수 주유취급소 기준','표지·게시판'],
 '11':['판매취급소 종류와 취급 품명·수량','판매실·저장실 위치 및 구획','건축구조 및 출입구 방화설비','위험물 용기·진열·선반의 안전성','환기·채광·조명 및 유출 방지','표지·게시판'],
 '12':['이송 경로 및 배관의 위치·이격','배관 재질·내압·접합 및 부식 방지','매설·횡단·노출부 보호','압력감시장치·누설검지 및 안전장치','이송 중지·긴급차단과 비상조치','이송시설 검사 및 해당 특례'],
 '13':['일반취급소 취급 공정 및 별표 16 특례 유형','안전거리·보유공지 및 특례 적용 여부','건축물 구조·방화구획·개구부','취급설비·저장/취급탱크 및 배관','유출방지·집유·환기·배출과 전기설비','안전장치·접지·피뢰 및 표지']
};
const TEMP_TECH_IDS=['2','3','4','7','8'];
function criterion(title,ref,kind='C'){return I(title,ref,kind)}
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
   return [criterion('선택 시설의 탱크 구조·재료·용량 및 검사 적용 기준',baseRef),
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
 a.push(criterion(temp?'해당 저장소의 소화·경보·피난설비 추가 적용 여부(조례의 소화기 의무와 구분)':'품명·규모·시설형태별 소화·경보·피난설비 적용 기준','R:별표 17;R:제41~43조'));
 if(!temp)a.push(criterion('해당 시설의 실제 저장·취급 기준 및 준용·특례','R:별표 18;R:제49조'));
 return a;
}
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
 return a;
}
// 종전 제3조~제9조 실무 확인점. 정확한 기준·단서까지 연결할 수 있도록 조문을 분리.
const SMALL_OLD={
 '옥외':[[4,'경계표시와 폭 2m 이상 공지 또는 방화상 유효한 담(벽 접면 예외·동식물유류 특례 확인)'],[4,'옥외 선반 설치 시 불연재료, 견고성 및 높이 기준']],
 '옥내':[[5,'벽·기둥·바닥·보·천장의 내화구조 또는 불연재료'],[5,'개구부의 방화문 또는 드렌처설비'],[5,'선반의 불연재료·견고성'],[5,'채광·조명·환기설비']],
 '옥외탱크':[[6,'탱크 주변 폭 1m 이상 공지 또는 방화상 유효한 담(예외 확인)'],[6,'견고한 기초·탱크 고정'],[6,'탱크 재료·두께·충수/수압 시험 및 고체위험물 예외'],[6,'부식방지 및 밑판 보호'],[6,'통기관·안전장치 및 인화방지'],[6,'주입구·밸브·배관 개폐장치'],[6,'액체위험물 유출방지 및 인화점 예외'],[6,'수량 감지 장치']],
 '옥내탱크':[[7,'탱크와 벽·공작물 간 0.5m 이상 간격(점검 예외 확인)'],[7,'탱크실 불침투성 바닥·실외 유출방지'],[7,'채광·조명·환기'],[6,'제6조 준용: 기초·고정, 재료·시험, 부식방지, 통기관·안전장치, 주입구·밸브, 수량 감지(제1·9호 제외)']],
 '지하탱크':[[8,'탱크 재질·두께 및 비압력/압력탱크 시험'],[8,'매설 구조·탱크실 또는 누설방지 구조와 예외'],[8,'견고한 기초·고정 및 상부 하중 보호'],[8,'배관 상부 연결과 예외'],[8,'누설검사관 또는 누설검지설비'],[8,'계량구 아래 밑판 손상방지'],[6,'제6조 제4~6·10호 준용: 부식방지·통기관/안전장치·인화방지·수량 감지']],
 '이동탱크':[[9,'탱크 강판·내용적 및 안전밸브'],[9,'외면 방청·컨테이너식 고정 및 보호틀'],[9,'용기 이송 설비 자동폐쇄 및 용기적재함'],[9,'상치장소 표시·차량 위험물 표지'],[9,'상치장소의 옥내외 위치·구조·이격'],[9,'용기 직접 소분 및 직접 주유 제한·예외'],[9,'주입 중 원동기 정지·호스 결착·빈 상태 주차와 예외']]
};
const SMALL_NEW={
 '옥외':[[3,'옥외 저장·취급 장소의 경계·공지·방화상 유효한 담 및 특례'],[3,'옥외 용기·선반 설치 및 적재 기준']],
 '옥내':[[3,'옥내 저장·취급실의 벽·기둥·바닥·보·천장 구조'],[3,'개구부의 60분+·60분·30분 방화문 등 해당 기준'],[3,'선반의 재료 및 견고성'],[3,'채광·조명·환기설비']],
 '이동탱크':[[4,'탱크 구조·재료·용량 및 차량 최대적재량 기준'],[4,'안전밸브·방청 및 차량 고정·보호 구조'],[4,'표지·제품명 및 상치장소 기준'],[4,'다른 이동탱크로 주입 제한 및 직접 주유 제한·예외'],[4,'용기 이송·호스·주차 등 저장·취급 기준']],
 '옥외탱크':[[5,'탱크의 주위 공지 및 방화 구조'],[5,'기초·고정·재료·두께 및 적용 시험 기준'],[5,'부식방지·통기관·안전장치·인화방지'],[5,'주입구·밸브·배관 및 수량 감지'],[5,'위험물 누설·유출방지와 예외']],
 '옥내탱크':[[6,'탱크실 구조·탱크 간격 및 점검 공간'],[6,'바닥 구조·유출방지·채광·조명·환기'],[6,'옥내탱크의 준용되는 옥외탱크 기준 및 제외 대상']],
 '지하탱크':[[7,'탱크 재료·강도·내압시험'],[7,'탱크실·매설 구조·고정 및 상부하중 보호'],[7,'배관 연결·부식방지 및 누설검지'],[7,'계량·통기관·수량 감지 등 준용 기준']]
};
function smallLevel(c){const r=ratio(c);return !r.ok?'unknown':cmp(r.total,integer(1))>=0?'over':cmp(r.total,frac(1n,5n))>=0?'small':'under'}
function smallItems(c){
 const revised=era(c)==='개정', k=revised?'N':'O',level=smallLevel(c),r=ratio(c);
 if(level==='over')return [I('지정수량 이상: 소량위험물 업무가 아닌 허가·법정 예외의 적용 검토','L:제4·5조')];
 let a=[
 I('화재 예방상 안전한 장소 및 주변 정리 상태',k+':제2조'),
 I('누출·넘침·비산 방지 및 발화 요인·접촉·혼합 방지',k+':제2조'),
 I(revised?'화기 사용 및 용기 전도·충격 방지, 선반 고정과 낙하방지':'용기 전도·충격·낙하 방지, 선반 고정 및 발화성 물질 분리',k+':제2조'),
 ];
 if(!revised)a.push(I('판매·폐기할 때 자동판매기 제한 및 안전한 폐기 방법(해당 시)',k+':제2조','C'));
 if(level==='unknown')a.push(I('합산 배수 확정 후 1/5 이상 추가 시설기준을 검토','L:제4·5조','C'));
 if(level==='small'){
   for(const title of ['위험물 표지·게시판과 유별·품명·최대수량 표시','성상에 맞는 차광·환기·온습도 관리 및 변질 방지','점검·수리 시 안전조치 및 위험물 제거','탱크의 용량 초과 방지(탱크 사용 시)','가연성 가스·증기·분진에 대한 점화원과 전기설비 관리','작업 공정별 안전조치(가열·도장·세정·버너 등 해당 시)','취급설비 구조·정전기 제거·액상 위험물 유출방지','용기 적재 높이 및 안전 적재','적응성 있는 능력단위 3단위 이상 소화기구','설치 배관의 강도·내압·부식·열 및 매설부 보호(해당 시)'])a.push(I(title,k+':제3조'+(title.startsWith('적응성')?';R:별표 17':''),'C'));
   if(c.smallType){
     const rows=(revised?SMALL_NEW:SMALL_OLD)[c.smallType]||[];
     a.push(...rows.map(([n,t])=>I(t,k+':제'+n+'조','C')));
   }
 }
 if(revised&&r.ok&&r.items.some(x=>x.m.group==='제3류'))a.push(I('자연발화성물질·금수성물질 해당 성상: 방수·환기, 화기엄금/물기엄금 표시 및 적응성 소화용구 적용','N:제8조','C'));
 if(level==='small'&&r.items.some(x=>x.m.name.includes('동식물유류')||x.m.name.includes('동·식물유류')))a.push(I('동식물유류 특례: 옥외 저장·취급 장소 주위 폭 1m 이상 공지 또는 방화상 유효한 담, 준용·제외 기준',k+':제'+(revised?9:10)+'조','C'));
 return a;
}
// 공통적인 내부 경고를 의무적 확인 항목으로 반복 생성하지 않으며, 조건별 불필요 항목을 줄인다.
function taskItems(c,t){
 let a=t.items.slice();
 if((isTemp(c)||c.task==='small')&&era(c)==='미정')return [I('법령 적용 기준일을 먼저 선택하세요','L:제4·5조','I')];
 if(isTemp(c)){
   a=c.task==='tempchange'?[I('기존 승인 기간·장소·품명·수량·조건과 변경 범위 대조','L:제5조제2항;'+(era(c)==='개정'?'N:제10조':'O:제11조')),I('변경된 사항이 신규 승인 또는 재신청을 필요로 하는지 판단','L:제5조제2항;'+(era(c)==='개정'?'N:제10조':'O:제11조'))]:[];
   return a.concat(tempItems(c));
 }
 if(c.task==='small')return smallItems(c);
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
   const unresolved=legalDuties(c).filter(d=>d.status==='unknown');
   if(unresolved.length)a.push(I('법정대상 추가 확인: '+unresolved.map(d=>d.name).join(' / '),'E:제15~18조','C'));
 }
 return a;
}
function checklist(c){
 const t=T(c.task);if(!t)return [];
 let groups=[];
 // 업무별 서류 자체에 관할·신청권한을 이미 다루는 경우 중복 통합.
 if(['install','change','tanktest','complete','usepart','quantity','succession','closure','pause','resume','manager','prevention'].includes(c.task))
  groups.push(['common','접수 확인',[I('관할 및 신청·신고 대상 확인','L:제30조;E:제21조')]]);
 groups.push(['task',isTemp(c)?'임시승인 · 조례 기준':c.task==='small'?'조례 적용 기준':'업무별 검토',taskItems(c,t)]);
 if(t.facility&&c.facility&&(!isTemp(c)||era(c)!=='미정')&&['install','change','complete','inspection','temporary','tempchange','tanktest','usepart','quantity'].includes(c.task)){
   const x=f(c.facility),title=(isTemp(c)?'준용 저장소 기준 · ':c.task==='change'?'변경 범위의 시설기준 · ':'시설 기준 · ')+(x?.name||'');
   groups.push(['facility',title,facilityItems(c)]);
 }
 // Stable keys are derived from the criterion's content, not its position.
 // Prevent old index-based completions being assigned to a different criterion.
 const D=lawDate(c);groups=groups.map(([id,label,items])=>[id,label,items.map(v=>({...v,title:termTitle(v.title,D)}))]);
 const changed=[];for(const [,,items] of groups)for(const v of items)for(const s of String(v.ref||'').split(';')){const [k,...q]=s.split(':');if(LAW[k])for(const p of refParts(q.join(':')))for(const x of changesOf(k,lawPart(p)))if(x.ef<=D&&x.kind!=='wording'&&!changed.includes(x))changed.push(x)}
 if(changed.length)groups.unshift(['law','개정 확인',changed.map(x=>I(LAW[x.law].name+' '+x.part+' ('+kday(x.ef)+' 시행): '+changeSummary(x),x.law+':'+x.part,'C'))]);
 return groups.flatMap(([id,label,items])=>items.map(v=>({...v,id:criterionKey(id,v),group:label})));
}
// 항목 문구 속 법정기한을 기준일의 값으로 바꾼다.
const TERM_TITLES=[['dl.0',/(예정일 )\d+(일 전까지 신고 여부)/,x=>!/중지|재개/.test(x)],['dl.1',/(승계일부터 )\d+(일)/],['dl.2',/(폐지일부터 )\d+(일)/],['dl.3',/((?:중지|재개) 예정일 )\d+(일 전)/],['dl.4',/(해임·퇴직일부터 )\d+(일)/],['dl.5',/(선임일부터 )\d+(일)/],['dl.6',/(보존 및 (?:점검일부터 )?)\d+(일 이내)/]];
function termTitle(t,D){for(const [k,re,ok] of TERM_TITLES)if(re.test(t)&&(!ok||ok(t)))return t.replace(re,(_,a,b)=>a+val(k,D)+b);return t}
function criterionKey(group,v){let h=2166136261;for(const ch of (v.title+'|'+v.ref+'|'+v.kind)){h^=ch.codePointAt(0);h=Math.imul(h,16777619)}return group+':'+(h>>>0).toString(36)}

// --- 법정대상 판단: 법 제14·15·17~21·28조, 영 제15~18·20조, 규칙 제64·65·68·70·73조.
// 별도 입력한 허가대장 최대배수는 품목이 비어 있을 때만 이용. 단순 실제 재고량으로 비대상 판정 금지.
const DUTY_FIELDS=['facility','manualRatio','liquid','buried','gen','siteIV','permitMode'];
function dutyRatio(c){const r=ratio(c);if(r.ok)return {total:r.total,r,source:'품목별 최대수량 합산'};const m=dec(c.manualRatio||'');if(!c.materials?.length&&c.samePlace!=='no'&&m)return {total:m,r:null,source:'허가대장 확인 배수'};return {total:null,r:null,source:'최대 지정수량 배수 미확인'}}
function yesAt(total,n){return total===null?'unknown':cmp(total,integer(n))>=0?'yes':'no'}
const DUTY_TEXT={yes:'대상',no:'비대상',unknown:'추가 확인',conditional:'조건 확인'};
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
 return {value:null,upper:null,source:'탱크 1기 저장용량(L) 미확인'};
}
function volumeAt(l,n){return l.value?yesAt(l.value,n):l.upper&&cmp(l.upper,integer(n))<0?'no':'unknown'}
function facilityIVRatio(dr){return dr.r?dr.r.items.filter(i=>i.m.group==='제4류').reduce((a,i)=>add(a,i.v),integer(0)):null}
function preventionDuty(c,id,dr){
 const D=lawDate(c),v=k=>val('prevent.'+k,D);
 if(!f(id))return ['unknown','시설 유형을 선택하세요.'];
 if(id==='9'||id==='12')return ['yes','시설 유형 자체가 해당합니다.'];
 const n=['1','2','3','8','13'].includes(id)?v(id):0;
 if(!n)return ['no','시행령 제15조제1항에 열거된 시설 유형이 아닙니다.'];
 let st=yesAt(dr.total,n);
 if(st==='unknown')return [st,'허가대장 최대수량 배수 확인 필요 · '+n+'배 이상 기준'];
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
function legalDuties(c,facId=c.facility){const D=lawDate(c);return legalDutiesRaw(c,facId).map(d=>{const h=holdsFor(d.ref,D);return h.length&&['yes','no'].includes(d.status)&&d.id!=='maintenance'?{...d,status:'unknown',why:'개정으로 판정 보류: '+holdText(h)+'. 원문을 확인하세요. (개정 전 기준으로는 '+DUTY_TEXT[d.status]+')'}:d})}
function legalDutiesRaw(c,facId=c.facility){
 const x=f(facId);if(!x)return [];
 const D=lawDate(c),V=k=>val(k,D),temp=isTemp(c)||c.permitMode==='temp',dr=dutyRatio(c);
 if(temp)return [resultDuty('tempManager','임시저장 안전관리책임자','yes','조례에 따른 감독자 직위 책임자 지정·대리자 및 취급일지 관리',era({...c,basis:c.basis||TODAY()})==='개정'?'N:제10조':'O:제11조제4·5항','temporary'),resultDuty('tempPeriod','임시저장 승인기간','yes',V('temp')+'일 이내, 반복승인 및 경과조치 확인','L:제5조제2항','temporary'),resultDuty('tempStorage','선택 저장소 준용기준','yes',x.name+' 기준 및 적용 조례 확인','R:별표 '+x.annex,'temporary')];
 const out=[],p=preventionDuty(c,facId,dr),l=liquidVolume(c,dr);
 const perm=c.permitMode||'permitted';
 const manager=facId==='7'||perm==='exempt'?'no':perm==='unknown'?'unknown':'yes';
 out.push(resultDuty('manager','위험물안전관리자 선임',manager,facId==='7'?'이동탱크저장소는 선임 의무 제외':perm==='exempt'?'법 제6조제3항 허가 제외 시설로 입력함':perm==='unknown'?'법 제6조제3항의 허가 제외 여부 확인':'허가 제조소등 기준 · 해임/퇴직 후 '+V('dl.4')+'일 이내 재선임, 선임 후 '+V('dl.5')+'일 이내 신고. 자격은 영 별표 6 확인','L:제15조;E:제13조·별표 6','manager'));
 out.push(resultDuty('prevention','예방규정 작성·제출',p[0],p[1]+' · 대상인 경우 사용 시작 전 제출','L:제17조;E:제15조','prevention'));
 let period=p[0],reason=p[1];
 if(['5','7'].includes(facId)){period='yes';reason='지하탱크저장소 또는 이동탱크저장소는 시설 유형 자체가 대상';}
 else if(['1','10','13'].includes(facId)){
  if(c.buried==='yes'){period='yes';reason='지하 매설 취급탱크가 있는 제조소·주유취급소·일반취급소';}
  else if(p[0]==='yes'){period='yes';reason='예방규정 대상 제조소등에 해당';}
  else if(c.buried!=='no'){period='unknown';reason=(p[0]==='unknown'?'예방규정 대상 및 ':'')+'지하 매설 취급탱크 유무 확인 필요';}
 }else if(p[0]==='yes')reason='예방규정 대상 제조소등에 해당';
 out.push(resultDuty('periodic','정기점검 및 결과 제출',period,reason+(period==='yes'?' · 연 1회 이상 점검, 점검일부터 '+V('dl.6')+'일 이내 결과 제출(일반 기록 3년 보존)':''),'E:제16조;L:제18조제1·2항;R:제64·68조','periodic'));
 const reg=facId==='3'?volumeAt(l,V('regular')):'no';
 const regWhy=facId!=='3'?num(V('regular'))+'L 이상 액체위험물 옥외탱크저장소에 해당하지 않음':reg==='unknown'?l.source+' · '+num(V('regular'))+'L 이상 여부 확인':l.source+(l.value?' '+prettyNumber(fmt(l.value))+'L':'')+' · '+num(V('regular'))+'L '+(reg==='yes'?'이상':'미만');
 out.push(resultDuty('regular','정기검사',reg,regWhy+(reg==='yes'?' · 중간 4년, 정밀 최초 12년·최근 정밀검사 후 11년 이내(지정 시기·특례 확인)':''),'E:제17조;L:제18조제3항;R:제70조','periodic'));
 if(facId==='3')out.push(resultDuty('structure','특정·준특정 옥외탱크 구조안전점검',reg,regWhy+(reg==='yes'?' · 최초 12년, 최근 정밀검사 후 11년, 인정된 안전조치 13년 등 적용 시기 및 기록 보존 25년/30년 확인':''),'R:제65조','periodic'));
 const evaluation=p[0]==='no'||(dr.total!==null&&cmp(dr.total,integer(V('evaluation')))<0)?'no':p[0]==='yes'&&dr.total!==null?yesAt(dr.total,V('evaluation')):'unknown';
 out.push(resultDuty('evaluation','예방규정 이행실태 평가',evaluation,p[0]==='no'?'예방규정 대상이 아님':'예방규정 대상 중 '+num(V('evaluation'))+'배 이상인지 확인 · 평가 가능 대상','L:제17조제4항;E:제15조제2항','prevention'));
 if(['1','3','13'].includes(facId)){
  const local=facilityIVRatio(dr);
  const site=dec(c.siteIV||''),limit=facId==='3'?V('brigadeTank'):V('brigade'),excluded=facId==='13'&&['burner','fill','hydraulic','mine'].includes(c.gen);
  let b='unknown',why='동일 사업소 내 해당 시설군의 제4류 합산 배수 '+limit.toLocaleString('ko-KR')+'배 이상 여부 확인';
  if(facId==='13'&&(!c.gen||c.gen==='unknown')&&(site||local&&cmp(local,integer(limit))>=0))why+=' · 일반취급소 제외 유형 확인';
  else if(site!==null&&local&&cmp(site,local)<0&&!excluded){why+=' · 사업소 합계가 현재 시설 제4류 배수보다 작아 재확인';}
  else if(site!==null){b=yesAt(site,limit);why='입력한 적격 시설군 사업소 합계 '+fmt(site)+'배 · 기준 '+limit.toLocaleString('ko-KR')+'배';}
  else if(!excluded&&local&&cmp(local,integer(limit))>=0){b='yes';why='현재 시설 제4류 배수 '+fmt(local)+'배가 이미 기준 충족(사업소 전체와 예외 확인)';}
  else if(excluded)why='선택한 일반취급소는 자체소방대 산정 제외 유형 · 사업소 다른 적격 시설은 별도 합산';
  out.push(resultDuty('brigade','자체소방대 (사업소 단위)',b,why,'L:제19조;E:제18조·별표 8;R:제73조','brigade'));
 }
 out.push(resultDuty('education','안전교육',facId==='7'?'yes':manager==='yes'?'yes':'conditional',facId==='7'?'위험물운송자 교육대상·자격 확인':manager==='yes'?'선임된 안전관리자 실무교육: 선임 후 6개월 이내, 이후 2년마다 1회(교육이력·특례 확인)':'실제 안전관리자·운반자·운송자 등 교육 대상 직무 확인','L:제28조;E:제20조;R:별표 24','education'));
 if(facId==='7')out.push(resultDuty('transport','위험물운송자 자격·운송기준','yes','이동탱크저장소의 운송자 자격 및 운송기준, 운송책임자 적용 물질 여부 확인','L:제21조;E:제19조;R:별표 21','education'));
 // Installation-related duties, shown separately from ongoing duties.
 const technology=facId==='9'?'yes':facId==='3'?volumeAt(l,V('techTank')):['1','13'].includes(facId)?yesAt(dr.total,V('techRatio')):'no';
 out.push(resultDuty('technology','설치·변경허가 기술원 기술검토',technology,(facId==='9'?'암반탱크저장소':facId==='3'?'옥외탱크저장소 저장용량 '+num(V('techTank'))+'L 이상 기준(허가도면 용량 확인)':['1','13'].includes(facId)?'제조소·일반취급소 '+num(V('techRatio'))+'배 이상 기준':'시행령 제6조제2항제3호 열거 시설 아님')+' · 보수 등 부분변경 고시 특례 확인','E:제6조제2항제3호','install'));
 if(facId==='3'){
   const big=volumeAt(l,V('tankGround'));
   out.push(resultDuty('tankGround','탱크안전성능검사: 기초·지반 및 용접부',big,'개별 액체위험물탱크 용량 '+num(V('tankGround'))+'L 이상 기준(허가도면 용량과 변경공사 예외 확인)','L:제8조;E:제8조·별표 4','tanktest'));
 }
 if(['3','4','5','6','7','9','1','10','13'].includes(facId))out.push(resultDuty('tankBasic','탱크안전성능검사: 충수·수압 등',facId==='9'?'yes':'conditional',facId==='9'?'암반탱크검사 대상 · 기타 검사 종류 확인':'액체위험물탱크 적용 대상·용량, 제외 및 면제 증명 확인(제조소·일반취급소 지정수량 미만 취급탱크 등)','E:제8·9조;R:제12~18조','tanktest'));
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

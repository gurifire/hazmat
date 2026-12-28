// 외부 라이브러리 없이 엑셀(.xlsx) 파일을 만든다. 압축하지 않은 ZIP에 시트 XML을 담는다.
const CRC_TABLE=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xEDB88320^(n>>>1):n>>>1;return n>>>0});
function crc32(b){let c=0xFFFFFFFF;for(const x of b)c=CRC_TABLE[(c^x)&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0}
function zipStore(files){
 const enc=new TextEncoder(),parts=[],dir=[];let at=0;
 const rec=(sig,spec)=>{const b=new Uint8Array(4+spec.reduce((a,[,n])=>a+n,0)),v=new DataView(b.buffer);v.setUint32(0,sig,true);let p=4;for(const [x,n] of spec){n===2?v.setUint16(p,x,true):v.setUint32(p,x,true);p+=n}return b};
 for(const [name,text] of files){
  const n=enc.encode(name),d=enc.encode(text),head=[[20,2],[0x800,2],[0,2],[0,2],[33,2],[crc32(d),4],[d.length,4],[d.length,4],[n.length,2],[0,2]];
  parts.push(rec(0x04034b50,head),n,d);dir.push(rec(0x02014b50,[[20,2],...head,[0,2],[0,2],[0,2],[0,4],[at,4]]),n);at+=30+n.length+d.length;
 }
 const size=dir.reduce((a,b)=>a+b.length,0),all=[...parts,...dir,rec(0x06054b50,[[0,2],[0,2],[files.length,2],[files.length,2],[size,4],[at,4],[0,2]])],out=new Uint8Array(at+size+22);
 let p=0;for(const b of all){out.set(b,p);p+=b.length}return out;
}
const xmlText=s=>String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uD800-\uDFFF\uFFFE\uFFFF]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const colName=i=>i<26?String.fromCharCode(65+i):colName(Math.floor(i/26)-1)+colName(i%26);
// 칸 값: 글자, 숫자, [글자, 모양이름]
const XF={head:[1,2,'center'],text:[0,0,'left'],mid:[0,0,'center'],num:[0,0,'right',3],dec:[0,0,'right',164],bold:[3,0,'left'],key:[3,3,'left'],title:[4,0,'left',0,1],sub:[5,0,'left',0,1],ok:[6,0,'center'],fix:[2,4,'center'],unknown:[7,5,'center'],none:[5,0,'center']},XF_ID=Object.fromEntries(Object.keys(XF).map((k,i)=>[k,i+1]));
const xfont=(sz,color,b)=>'<font>'+(b?'<b/>':'')+'<sz val="'+sz+'"/><color rgb="FF'+color+'"/><name val="맑은 고딕"/></font>',xfill=c=>'<fill><patternFill patternType="solid"><fgColor rgb="FF'+c+'"/></patternFill></fill>';
const XLSX_STYLE='<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="#,##0.0###"/></numFmts><fonts count="8">'+[[10,'222222'],[10,'FFFFFF',1],[10,'B3261E',1],[10,'222222',1],[15,'1A2B5F',1],[10,'666666'],[10,'2E7D32',1],[10,'9A5B00',1]].map(x=>xfont(...x)).join('')+'</fonts>'+
 '<fills count="6"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>'+['1A2B5F','EEF1F6','FDECEA','FFF4DF'].map(xfill).join('')+'</fills>'+
 '<borders count="2"><border/><border>'+['left','right','top','bottom'].map(x=>'<'+x+' style="thin"><color rgb="FFC9CED6"/></'+x+'>').join('')+'</border></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="'+(Object.keys(XF).length+1)+'"><xf/>'+
 Object.values(XF).map(([f,b,h,n=0,plain])=>'<xf numFmtId="'+n+'" fontId="'+f+'" fillId="'+b+'" borderId="'+(plain?0:1)+'" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="'+h+'" vertical="center"'+(plain?'':(h==='center'?'':' indent="1"')+' wrapText="1"')+'/></xf>').join('')+'</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
function xlsxCell(v,ref,style='text'){
 if(v?.runs)return '<c r="'+ref+'" s="'+XF_ID[style]+'" t="inlineStr"><is>'+v.runs.map(([t,on])=>'<r><rPr>'+(on?'<b/><u/>':'')+'<sz val="10"/><color rgb="FF'+(on?'B3261E':'222222')+'"/><rFont val="맑은 고딕"/></rPr><t xml:space="preserve">'+xmlText(t)+'</t></r>').join('')+'</is></c>';
 if(Array.isArray(v))[v,style]=v;
 if(typeof v==='number')return '<c r="'+ref+'" s="'+XF_ID[Number.isInteger(v)?'num':'dec']+'"><v>'+v+'</v></c>';
 return '<c r="'+ref+'" s="'+XF_ID[style]+'" t="inlineStr"><is><t xml:space="preserve">'+xmlText([...String(v??'')].slice(0,30000).join(''))+'</t></is></c>';
}
// 줄바꿈과 칸 너비로 행 높이를 정한다. 한글은 두 칸으로 세고 낱말 단위 줄바꿈을 따른다.
const wide=s=>[...s].reduce((n,ch)=>n+(ch>'\u00ff'?2:1.15),0);
function cellLines(v,w){return String(v?.runs?v.runs.map(r=>r[0]).join(''):Array.isArray(v)?v[0]:v??'').split('\n').reduce((a,l)=>{let n=1,at=0;for(const q of l.split(/(?<= )/)){const k=wide(q);if(at&&at+k>w-4){n++;at=0}at+=k;while(at>w-4){n++;at-=w-4}}return a+n},0)}
// sheets: [{name, title, sub, cols:[[제목,너비,모양],…], rows}] 제목 두 줄, 머리글, 내용 순서
function xlsxFile(sheets){
 const X='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',M='http://schemas.openxmlformats.org/spreadsheetml/2006/main',R='http://schemas.openxmlformats.org/officeDocument/2006/relationships',P='http://schemas.openxmlformats.org/package/2006/relationships';
 const range=s=>['A','3',colName(s.cols.length-1),s.rows.length+3],row=(n,ht,cells)=>'<row r="'+n+'" ht="'+ht+'" customHeight="1">'+cells+'</row>';
 const sheet=(s,i)=>{const [a,b,c,d]=range(s);return X+'<worksheet xmlns="'+M+'"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView showGridLines="0" workbookViewId="0"'+(i?'':' tabSelected="1"')+'><pane ySplit="3" topLeftCell="A4" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>'+s.cols.map(([,w],i)=>'<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+w+'" customWidth="1"/>').join('')+'</cols><sheetData>'+
  row(1,28,xlsxCell(s.title,'A1','title'))+row(2,20,xlsxCell(s.sub,'A2','sub'))+row(3,24,s.cols.map(([t],c)=>xlsxCell(t,colName(c)+3,'head')).join(''))+
  s.rows.map((r,n)=>row(n+4,Math.min(400,8+15*Math.max(...r.map((v,c)=>cellLines(v,s.cols[c][1])))),r.map((v,c)=>xlsxCell(v,colName(c)+(n+4),s.cols[c][2])).join(''))).join('')+
  '</sheetData>'+(s.filter?'<autoFilter ref="'+a+b+':'+c+d+'"/>':'')+'<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.6" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/><headerFooter><oddFooter>&amp;C&amp;P / &amp;N</oddFooter></headerFooter></worksheet>'};
 const ref=(s,t)=>"'"+xmlText(s.name)+"'!"+t,names=sheets.flatMap((s,i)=>{const [a,b,c,d]=range(s);return [...(s.filter?['<definedName name="_xlnm._FilterDatabase" localSheetId="'+i+'" hidden="1">'+ref(s,'$'+a+'$'+b+':$'+c+'$'+d)+'</definedName>']:[]),'<definedName name="_xlnm.Print_Titles" localSheetId="'+i+'">'+ref(s,'$3:$3')+'</definedName>']});
 return zipStore([
  ['[Content_Types].xml',X+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'+sheets.map((_,i)=>'<Override PartName="/xl/worksheets/sheet'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('')+'</Types>'],
  ['_rels/.rels',X+'<Relationships xmlns="'+P+'"><Relationship Id="rId1" Type="'+R+'/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
  ['xl/workbook.xml',X+'<workbook xmlns="'+M+'" xmlns:r="'+R+'"><sheets>'+sheets.map((s,i)=>'<sheet name="'+xmlText(s.name)+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>').join('')+'</sheets><definedNames>'+names.join('')+'</definedNames></workbook>'],
  ['xl/_rels/workbook.xml.rels',X+'<Relationships xmlns="'+P+'">'+sheets.map((_,i)=>'<Relationship Id="rId'+(i+1)+'" Type="'+R+'/worksheet" Target="worksheets/sheet'+(i+1)+'.xml"/>').join('')+'<Relationship Id="rId'+(sheets.length+1)+'" Type="'+R+'/styles" Target="styles.xml"/></Relationships>'],
  ['xl/styles.xml',X+XLSX_STYLE],...sheets.map((s,i)=>['xl/worksheets/sheet'+(i+1)+'.xml',sheet(s,i)])]);
}
// 검토 한 건을 체크리스트·검토 요약·위험물 품목 시트로 정리한다.
function caseXlsx(c){
 const {r,p}=resultSummary(c),enf=c.task==='enforce',rows=reportRows(c),title=T(c.task).name+' 검토 · '+c.label;
 const sub=[caseBrief(c),'기준일 '+(c.basis?kday(c.basis):'미정'),'확인 '+p.done+' / '+p.total,p.fix&&(isSite(c)?'부적합 ':'보완 ')+p.fix+'건'].filter(Boolean).join('  |  '),groups=new Set(rows.map(x=>x.a.group)).size>1;
 const facts=[['업무',T(c.task).name],...caseKeys(c).map(([k,v])=>[k,v]),['검토 상태',c.status],['접수일시',c.receipt?kday(c.receipt.slice(0,10))+' '+c.receipt.slice(11):''],['상세 조건',c.facts],[isSite(c)?stName(c,'fix')+' 사항':'보완 사항',rows.filter(x=>x.st==='fix').map(x=>'· '+x.a.title+(x.memo?': '+x.memo:'')).join('\n')],['적용할 처분',sanctionLines(c).join('\n')],['의견',c.notes],['참고','실무 참고용 검토 기록입니다. 공식 허가·처분 결과가 아닙니다. (위험물어봐 V'+APP_VERSION+')']].filter(x=>x[1]);
 return xlsxFile([
  {name:enf?'업무 진행 순서':'체크리스트',title,sub,filter:true,cols:[['번호',6,'mid'],...(groups?[['구분',18,'mid']]:[]),[enf?'할 일':'검토 항목',36,'bold'],['기준 요약',62],['근거',32],['상태',12,'mid'],['메모',28]],
   rows:rows.map((x,i)=>[[String(i+1),'mid'],...(groups?[x.a.group]:[]),x.a.title,x.a.hint||'',String(x.a.ref||'').split(';').map(refText).join('\n'),[stName(c,x.st),x.st==='na'?'none':x.st],x.memo])},
  {name:'검토 요약',title,sub,cols:[['항목',22,'key'],['내용',100]],rows:facts},
  ...(r.ok&&r.items.length?[{name:'위험물 품목',title,sub:'합산 배수 '+ratioLabel(r)+'배',cols:[['유별',12,'mid'],['품명',44,'bold'],['수량',14],['단위',8,'mid'],['지정수량',14],['배수',12]],rows:r.items.map(x=>{const q=Number(String(x.q).replace(/,/g,''));return [x.m.group,x.m.name,q,x.m.units,Number(x.d),Math.round(q/Number(x.d)*1e4)/1e4]})}]:[])]);
}

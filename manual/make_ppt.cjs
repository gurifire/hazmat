// 사용설명서 PPT 만들기. 글은 content.json, 화면은 shots/*.jpg, 번호 자리는 shots.json (앱의 사용설명서 화면과 같은 자료)
const P=require('pptxgenjs'),fs=require('fs'),path=require('path'),sharp=require('sharp'),SK=process.env.PPTX_SKILL;
const C=JSON.parse(fs.readFileSync(path.join(__dirname,'content.json'))),POS=JSON.parse(fs.readFileSync(path.join(__dirname,'shots.json'))),APP=JSON.parse(fs.readFileSync(path.join(__dirname,'../app.json')));
const {applyTheme}=require(path.join(SK,'scripts/apply_theme.js'));
const THEME={name:'위험물어봐',headFontFace:'맑은 고딕',bodyFontFace:'맑은 고딕',colors:{dk1:'1B1D21',lt1:'FFFFFF',dk2:'565B63',lt2:'F4F5F7',accent1:'E8C789',accent2:'D2452A',accent3:'8A5A16',accent4:'E4E6EA',accent5:'2F7D4B',accent6:'2F67B0',hlink:'8A5A16',folHlink:'8A5A16'}};
const OUT=path.join(__dirname,APP.name+'_사용설명서.pptx');
(async()=>{
const p=new P();p.layout='LAYOUT_WIDE';p.title=APP.name+' 사용설명서';p.author=APP.name;p.theme={headFontFace:THEME.headFontFace,bodyFontFace:THEME.bodyFontFace};
const S=p.SchemeColor,X=.6,W=13.33,TOP=2.12,BOT=6.95;
p.defineSlideMaster({title:'COVER',background:{color:S.text1},objects:[
 {placeholder:{options:{name:'title',type:'title',x:.9,y:2.1,w:6.6,h:1.1,fontSize:48,bold:true,color:S.background1,align:'left',valign:'middle',margin:0},text:'제목'}},
 {placeholder:{options:{name:'lead',type:'body',x:.9,y:3.35,w:6.6,h:1.1,fontSize:20,color:S.accent1,align:'left',valign:'top',margin:0},text:'설명'}}]});
p.defineSlideMaster({title:'BODY',background:{color:S.background2},objects:[
 {placeholder:{options:{name:'chip',type:'body',x:X,y:.42,w:5,h:.32,fontSize:12,bold:true,color:S.accent3,align:'left',valign:'middle',margin:0},text:'구분'}},
 {placeholder:{options:{name:'title',type:'title',x:X,y:.78,w:7.3,h:.62,fontSize:30,bold:true,color:S.text1,align:'left',valign:'middle',margin:0},text:'제목'}},
 {placeholder:{options:{name:'lead',type:'body',x:X,y:1.46,w:7.3,h:.36,fontSize:15,color:S.text2,align:'left',valign:'middle',margin:0},text:'설명'}}],
 slideNumber:{x:12.2,y:7.05,w:.6,h:.25,fontSize:10,color:S.text2,align:'right'}});
const wid=(s,pt)=>[...s].reduce((a,c)=>a+(c===' '?.32:/[ -~]/.test(c)?.56:1),0)*pt/72;
const warn=(s,pt,w,at)=>s.split('\n').forEach(l=>{if(wid(l,pt)>w*.97)console.log('넘침',at,l,wid(l,pt).toFixed(2),'>',w)});
const join=(s,pt,w)=>{const o=s.split('\n').map((l,i,a)=>i<a.length-1&&/(니다|세요|시오)$/.test(l)?l+'.':l).join(' ');return wid(o,pt)<=w*.94?o:s};
const tx=(s,t,o)=>s.addText(t,{isTextBox:true,margin:0,color:S.text1,valign:'middle',...o});
const card=(s,x,y,w,h,name)=>s.addShape(p.ShapeType.roundRect,{x,y,w,h,rectRadius:.09,fill:{color:S.background1},line:{color:S.accent4,width:1},objectName:name});
const num=(s,x,y,n,d=.36)=>s.addText(String(n),{shape:p.ShapeType.ellipse,x,y,w:d,h:d,fill:{color:S.accent2},color:S.background1,bold:true,fontSize:d>.32?14:11,align:'center',valign:'middle',margin:0,objectName:'번호 '+n});
const file=k=>path.join(__dirname,'shots',k+'.jpg');
const phone=(s,k,x,y,h,marks,alt)=>{const w=h*390/800;s.addShape(p.ShapeType.roundRect,{x:x-.09,y:y-.09,w:w+.18,h:h+.18,rectRadius:.14,fill:{color:S.text1},objectName:'화면 틀'});s.addImage({path:file(k),x,y,w,h,altText:alt,objectName:'앱 화면'});marks.forEach(([a,b],i)=>num(s,x+w*a/100-.14,y+h*b/100-.14,i+1,.28))};
const qr=await sharp(fs.readFileSync(path.join(__dirname,'../design/qr.svg')),{density:600}).resize(900,900).flatten({background:'#ffffff'}).png().toBuffer();
const QR='image/png;base64,'+qr.toString('base64');
// 표지
p.addSection({title:'표지'});let s=p.addSlide({masterName:'COVER',sectionTitle:'표지'});
s.addImage({path:path.join(__dirname,'../icons/icon-512.png'),x:.9,y:1.05,w:.8,h:.8,altText:APP.name+' 로고',objectName:'로고'});
s.addText(APP.name,{placeholder:'title'});s.addText('사용설명서\n처음 쓰는 분도 순서대로 따라 하면 됩니다',{placeholder:'lead'});
tx(s,APP.url.replace(/\/$/,''),{x:.9,y:5.9,w:6.5,h:.35,fontSize:14,color:S.accent4,hyperlink:undefined});tx(s,'V'+APP.version+' 기준',{x:.9,y:6.25,w:6,h:.3,fontSize:12,color:S.accent4});
{const h=6.3,w=h*390/800;s.addShape(p.ShapeType.roundRect,{x:8.9-.1,y:.6-.1,w:w+.2,h:h+.2,rectRadius:.16,fill:{color:S.text2},objectName:'화면 틀'});s.addImage({path:file('home'),x:8.9,y:.6,w,h,altText:'앱 첫 화면',objectName:'앱 화면'})}
// 차례 + 빠른 시작
p.addSection({title:'한눈에 보기'});s=p.addSlide({masterName:'BODY',sectionTitle:'한눈에 보기'});
s.addText('한눈에 보기',{placeholder:'chip'});s.addText('검토는 네 단계로 끝납니다',{placeholder:'title'});s.addText('급하면 이 장만 보고 시작해도 됩니다',{placeholder:'lead'});
{const n=C.quick.length,g=.42,w=(W-2*X-g*(n-1))/n;C.quick.forEach(([a,b],i)=>{const x=X+i*(w+g);card(s,x,TOP,w,1.95,'단계 '+(i+1));num(s,x+.24,TOP+.24,i+1,.42);tx(s,a,{x:x+.24,y:TOP+.82,w:w-.4,h:.36,fontSize:18,bold:true});tx(s,b.replace(/(고릅니다|넣습니다|확인합니다|받습니다)$/,m=>m),{x:x+.24,y:TOP+1.2,w:w-.4,h:.6,fontSize:14,color:S.text2,valign:'top'});if(i<n-1)s.addShape(p.ShapeType.chevron,{x:x+w+.12,y:TOP+.86,w:.18,h:.26,fill:{color:S.accent3},objectName:'화살표'})})}
{const y=4.55;tx(s,'이 설명서의 차례',{x:X,y,w:6,h:.36,fontSize:16,bold:true});const n=C.parts.length,g=.2,w=(W-2*X-g*(n-1))/n;let pg=3;C.parts.forEach((q,i)=>{const x=X+i*(w+g),l=q.chapters.map(c=>c.t.replace(/^[①-④] /,''));card(s,x,y+.5,w,1.75,q.name);tx(s,[{text:q.name,options:{bold:true,fontSize:15,color:S.text1}},{text:'  '+pg+'쪽부터',options:{fontSize:12,color:S.text2}}],{x:x+.2,y:y+.64,w:w-.3,h:.34});tx(s,q.chapters.length+'가지',{x:x+.2,y:y+1.02,w:w-.4,h:.28,fontSize:13,color:S.accent3,bold:true});tx(s,({시작하기:'설치하고\n메뉴를 익힙니다',검토하기:'민원과 검사를\n처리합니다',행정처분:'처분 기준과\n순서를 찾습니다',찾아보기:'계산하고\n서식을 받습니다',알아두기:'용어와\n주의할 점입니다'})[q.name],{x:x+.2,y:y+1.34,w:w-.3,h:.7,fontSize:13,color:S.text2,valign:'top'});pg+=q.chapters.length})}
for(const part of C.parts){p.addSection({title:part.name});part.chapters.forEach((c,ci)=>{
 s=p.addSlide({masterName:'BODY',sectionTitle:part.name});s.addText(part.name+'  '+(ci+1)+' / '+part.chapters.length,{placeholder:'chip'});s.addText(c.t,{placeholder:'title'});s.addText(c.lead,{placeholder:'lead'});warn(c.t,30,7.3,c.id);warn(c.lead,15,7.3,c.id);
 if(c.table||c.defs){const a=c.table||c.defs,cols=2,rows=Math.ceil(a.length/cols),g=.22,w=(W-2*X-g)/2,h=(BOT-TOP-g*(rows-1))/rows;
  a.forEach(([t,d],i)=>{const x=X+(i%cols)*(w+g),y=TOP+Math.floor(i/cols)*(h+g);card(s,x,y,w,h,t);const pt=14.5,iw=w-.56;
   let l=d;if(wid(d,pt)>iw*.94){const ws=d.split(' ');let best=null;for(let k=1;k<ws.length;k++){const A=ws.slice(0,k).join(' '),B=ws.slice(k).join(' '),m=Math.max(wid(A,pt),wid(B,pt))-(/[.,]$/.test(A)?1.2:0);if(Math.max(wid(A,pt),wid(B,pt))<=iw*.95&&(!best||m<best[0]))best=[m,A+'\n'+B]}l=best?best[1]:d}warn(l,pt,iw,c.id);
   const n=l.split('\n').length,H=.36+.08+n*.3,y0=y+(h-H)/2;tx(s,t,{x:x+.28,y:y0,w:iw,h:.36,fontSize:17,bold:true});tx(s,l,{x:x+.28,y:y0+.44,w:iw,h:n*.3,fontSize:pt,color:S.text2,valign:'top',lineSpacingMultiple:1.05})});return}
 const few=c.steps.length<4,pw=4.3,px=W-X-pw,cw=px-.55-X,iw=cw-.86-.2,pt=few?16:14.5,T=few?19:16.5,th=few?.4:.34,lh=few?.34:.3,pad=few?c.steps.length<3?.28:.17:.18;s.addShape(p.ShapeType.roundRect,{x:px,y:.45,w:pw,h:6.5,rectRadius:.18,fill:{color:S.accent4},objectName:'화면 판'});
 if(c.img==='qr'){s.addShape(p.ShapeType.roundRect,{x:px+.5,y:1.45,w:3.3,h:3.3,rectRadius:.12,fill:{color:S.background1},objectName:'QR 바탕'});s.addImage({data:QR,x:px+.7,y:1.65,w:2.9,h:2.9,altText:'앱 주소 QR 코드',objectName:'QR'});tx(s,'휴대폰 카메라로 찍으세요',{x:px+.2,y:4.95,w:pw-.4,h:.35,fontSize:16,bold:true,align:'center'});tx(s,APP.url.replace(/^https:\/\/|\/$/g,''),{x:px+.2,y:5.32,w:pw-.4,h:.32,fontSize:13,color:S.text2,align:'center'})}
 else{const h=6.0,w=h*390/800;phone(s,c.id,px+(pw-w)/2,.7,h,POS[c.id],c.t+' 화면')}
 const a=c.steps.map(([t,d])=>[t,few?d:join(d,pt,iw)]),hs=a.map(([,d])=>pad*2+th+.04+d.split('\n').length*lh),sum=hs.reduce((x,y)=>x+y,0),gap=Math.min(few?.45:.37,(BOT-TOP-sum)/Math.max(1,a.length-1));if(gap<.1)console.log('높이 넘침',c.id,gap);
 let y=TOP;a.forEach(([t,d],i)=>{card(s,X,y,cw,hs[i],t);num(s,X+.24,y+(hs[i]-.38)/2,i+1,.38);tx(s,t,{x:X+.86,y:y+pad,w:iw,h:th,fontSize:T,bold:true});tx(s,d,{x:X+.86,y:y+pad+th+.04,w:iw,h:d.split('\n').length*lh,fontSize:pt,color:S.text2,valign:'top',lineSpacingMultiple:1.05});warn(d,pt,iw,c.id);y+=hs[i]+gap});
})}
await p.writeFile({fileName:OUT});await applyTheme(OUT,THEME);console.log(OUT,Math.round(fs.statSync(OUT).size/1024)+'KB');
})();

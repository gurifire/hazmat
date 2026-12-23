/* Original conceptual hazardous-material facility motion illustrations. Not technical plans. */
const TANKFIELD_BASE={id:'d01',name:'Tankfield',ko:'탱크필드',motion:'옥외탱크저장소 · 탱크 표면의 느린 스캔',desc:'블랙·샴페인 골드 / 상단 업무 바, 큰 그래픽과 2×2 현황',layout:'topbar',layoutLabel:'상단 업무 바',pick:1,bg:'#101113',end:'#26221c',ink:'#faf2df',accent:'#e8c789',accent2:'#fff2c9',mode:'tankfield',areas:['hero status','actions records','notice notice'],cols:[1.55,1]};
const specs=[
['Tankfield','탱크필드','옥외탱크저장소 · 탱크 표면의 느린 스캔','기존 선정 모션을 그대로 유지','tankfield'],
['Hologram','탱크 홀로그램','저장탱크 · 층별 정밀 스캔','탱크의 입체 외곽을 따라 순환하는 광선','hologram'],
['Liquid Gold','리퀴드 골드','액체위험물 · 한 방울의 물성','투명한 금빛 액적 안에서 흐르는 유체','liquidgold'],
['Spherical','구형 저장시설','구형탱크 · 궤도상의 감시 신호','곡면과 위성처럼 순환하는 감시 링','sphere'],
['Material Atlas','머티리얼 아틀라스','위험물 분류 · 여섯 개의 물성 셀','육각 셀 내부 물성 모티브와 순차 점등','atlas'],
['Drum Vault','드럼 볼트','위험물 용기 · 저장 공간','원형 궤도를 따라 천천히 움직이는 드럼','vault'],
['Flow Circuit','플로우 서킷','위험물 취급 · 밸브와 흐름','중심 계기를 연결하는 부드러운 흐름','flowcircuit'],
['Subsurface','서브서피스','지하탱크저장소 · 투시 검사','지층 아래 탱크를 훑는 광학 스캔','subsurface'],
['Mobile Tank','모바일 탱크','이동탱크저장소 · 운행의 흐름','금속 탱크로리와 규칙적으로 흐르는 빛','mobiletank'],
['Safe Envelope','세이프 엔벨로프','위험물 안전관리 · 보호 경계','불꽃을 감싸는 입체 방패와 감시 파동','envelope'],
['Precision','프리시전','위험물 시설검사 · 점검 신호','정밀 검사 렌즈와 확인점이 순환하는 모션','precision'],
['Work Orbit','워크 오비트','통합 업무 중심 · 일곱 개의 기능 궤도','중심 위험물 데스크에 각 업무 기능의 신호가 연결되는 모션','workorbit'],
['Golden Route','골든 루트','검토 업무 흐름 · 연속적인 연결 경로','접수부터 기록까지 빛이 각 업무 모듈을 순서대로 통과','goldenroute'],
['Command Desk','커맨드 데스크','종합 업무 화면 · 상태 점등','일곱 기능이 한 화면에 펼쳐지고 검토 신호가 순환','commanddesk'],
['Golden Ledger','골든 레저','디지털 검토 서류 · 층별 정보 통합','겹쳐진 검토 서류와 일곱 업무 탭이 차례로 활성화','goldenledger'],
['Facility Nexus','시설 넥서스','시설과 행정 업무 · 정보 연동','시설을 중심으로 수량·근거·기한·검토·접수·기록 연결','facilitynexus'],
['Decision Core','디시전 코어','판단 정보 흐름 · 통합 검토','입력 정보와 법령 근거, 검토·기한·기록을 연결','decisioncore'],
['Time Control','타임 컨트롤','모든 업무와 기한 · 순환 관리','중심 기한 계기를 따라 각 업무의 검토 신호가 순환','timecontrol'],
['Evidence Matrix','에비던스 매트릭스','법령 근거 및 업무 기록 · 정보망','법령 근거와 입력·검토·기록 모듈 사이로 신호 이동','evidencematrix'],
['Data Prism','데이터 프리즘','검토 정보 융합 · 입체 레이어','일곱 업무를 나타내는 입체 정보층이 부드럽게 결합','dataprism'],
['Infinity Review','인피니티 리뷰','업무 전 과정 · 연속 검토','접수·판단·검토·기록을 잇는 두 개의 순환 경로','infinityreview'],
['Aurum Flame','아우룸 플레임','위험물의 불꽃 · 금빛 유선의 조형','여러 겹의 광선이 한 개의 불꽃처럼 부드럽게 변주','aurumflame'],
['Molecular Halo','몰레큘러 헤일로','물질의 구조 · 원형 분자 네트워크','추상 입체 물질 구조가 천천히 회전하고 입자가 이동','molecularhalo'],
['Crystal Vault','크리스털 볼트','고체위험물의 상징 · 금속성 결정','투명한 결정체가 회전하며 빛을 반사하는 입체 모션','crystalvault'],
['Liquid Lens','리퀴드 렌즈','액체위험물 · 회전하는 유체 렌즈','글라스 구체 속 액체 곡선과 부유 입자가 움직임','liquidlens'],
['Golden Ampoule','골든 앰플','위험물 용기 · 투명 용기와 액체','밀폐 용기 모티브 안에서 잔잔하게 흐르는 액체','goldenampoule'],
['Pressure Halo','프레셔 헤일로','안전관리 · 감시 계기의 원형 광선','원형 감시 링과 중심 액체 심벌의 회전','pressurehalo'],
['Containment','컨테인먼트','안전한 관리 · 입체 보호 궤도','물방울을 감싸는 여러 겹의 회전 보호 링','containment'],
['Hazard Prism','해저드 프리즘','위험물의 상징 · 입체 다이아몬드','입체 금빛 다이아몬드 안 불꽃과 반사광','hazardprism'],
['Golden Cell','골든 셀','위험물 보관 · 모듈형 큐브','독립된 금빛 큐브의 조형과 순환 스캔','goldencell'],
['Matter Orbit','매터 오비트','물질의 다양한 성질 · 물성의 순환','결정·액적·입자 형태가 하나의 궤도를 순환','matterorbit']
];
const MOTION_DESIGNS=specs.map(([name,ko,motion,desc,mode],i)=>({...TANKFIELD_BASE,id:'m'+String(i+1).padStart(2,'0'),name,ko,motion,desc,mode,pick:i===0?1:0}));
const LIGHT_ART={bg:'#faf6ec',end:'#eae1d1',ink:'#29241e',accent:'#9a6d32',accent2:'#715022'};
function appearanceFor(d,mode='dark'){return mode==='light'?{...d,...LIGHT_ART,light:true}:d}
const TAU=Math.PI*2, clamp01=x=>Math.max(0,Math.min(1,x)), mix=(a,b,t)=>a+(b-a)*t;
function rgb(hex){const s=hex.slice(1);return [0,2,4].map(i=>parseInt(s.slice(i,i+2),16))}
function rgba(hex,a){return 'rgba('+rgb(hex).join(',')+','+clamp01(a)+')'}
function circle(ctx,x,y,r,color,alpha=1){ctx.beginPath();ctx.arc(x,y,Math.max(0,r),0,TAU);ctx.fillStyle=rgba(color,alpha);ctx.fill()}
function trace(ctx,pts,color,width=1,alpha=1,close=false){if(!pts.length)return;ctx.beginPath();ctx.moveTo(...pts[0]);for(const p of pts.slice(1))ctx.lineTo(...p);if(close)ctx.closePath();ctx.strokeStyle=rgba(color,alpha);ctx.lineWidth=width;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke()}
function outline(ctx,pts,color,fill,alpha=.1,w=1){ctx.beginPath();ctx.moveTo(...pts[0]);for(const p of pts.slice(1))ctx.lineTo(...p);ctx.closePath();ctx.fillStyle=rgba(fill,alpha);ctx.fill();ctx.strokeStyle=rgba(color,.8);ctx.lineWidth=w;ctx.stroke()}
function halo(ctx,x,y,r,c,a){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgba(c,a));g.addColorStop(1,rgba(c,0));ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)}
function ellipse(ctx,x,y,rx,ry,rot,color,a=.4,w=1){ctx.beginPath();ctx.ellipse(x,y,rx,ry,rot,0,TAU);ctx.strokeStyle=rgba(color,a);ctx.lineWidth=w;ctx.stroke()}
function orbit(a,rx,ry,rot){const x=rx*Math.cos(a),y=ry*Math.sin(a);return [x*Math.cos(rot)-y*Math.sin(rot),x*Math.sin(rot)+y*Math.cos(rot)]}
function dotTrail(ctx,fn,t,c,c2){for(let j=12;j>=0;j--){let p=fn(t-j*.045);circle(ctx,p[0],p[1],j===0?3.3:1.7,c,j===0?.98:(1-j/13)*.42)}let p=fn(t);halo(ctx,p[0],p[1],19,c2,.20)}
function shade(ctx,pts,d,alpha){const g=ctx.createLinearGradient(-110,-100,110,100);g.addColorStop(0,rgba(d.accent2,alpha));g.addColorStop(.5,rgba(d.accent,alpha*.28));g.addColorStop(1,rgba(d.bg,alpha*.65));ctx.beginPath();ctx.moveTo(...pts[0]);pts.slice(1).forEach(p=>ctx.lineTo(...p));ctx.closePath();ctx.fillStyle=g;ctx.fill();ctx.strokeStyle=rgba(d.accent,.8);ctx.lineWidth=1.05;ctx.stroke()}

function rect(ctx,x,y,w,h,d,a=.14,stroke=true,r=4){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=rgba(d.accent,a);ctx.fill();if(stroke){ctx.strokeStyle=rgba(d.accent,.72);ctx.lineWidth=1.1;ctx.stroke()}}
function floor(ctx,d){let p=[[-142,48],[-16,6],[142,52],[6,111]];outline(ctx,p,d.accent,d.accent,.045,1);for(let j=1;j<8;j++){let f=j/8;trace(ctx,[[mix(p[0][0],p[1][0],f),mix(p[0][1],p[1][1],f)],[mix(p[3][0],p[2][0],f),mix(p[3][1],p[2][1],f)]],d.accent,.65,.21);trace(ctx,[[mix(p[0][0],p[3][0],f),mix(p[0][1],p[3][1],f)],[mix(p[1][0],p[2][0],f),mix(p[1][1],p[2][1],f)]],d.accent,.65,.21)}}
function tank(ctx,x,y,w,h,d,t,phase=0){let r=w/2,ry=w*.17,top=y-h,c=d.accent,l=d.accent2;let g=ctx.createLinearGradient(x-r,y,x+r,y);g.addColorStop(0,rgba(c,.22));g.addColorStop(.28,rgba(c,.58));g.addColorStop(.52,rgba(l,.35));g.addColorStop(1,rgba(c,.11));ctx.beginPath();ctx.moveTo(x-r,top);ctx.lineTo(x-r,y);ctx.ellipse(x,y,r,ry,0,Math.PI,0,true);ctx.lineTo(x+r,top);ctx.closePath();ctx.fillStyle=g;ctx.fill();ctx.strokeStyle=rgba(c,.7);ctx.lineWidth=1;ctx.stroke();ctx.beginPath();ctx.ellipse(x,top,r,ry,0,0,TAU);ctx.fillStyle=rgba(d.end,.90);ctx.fill();ctx.strokeStyle=rgba(l,.83);ctx.stroke();ellipse(ctx,x,top,r*.78,ry*.78,0,c,.38);for(let k=1;k<3;k++)ellipse(ctx,x,y-h*k/3,r,ry,0,c,.19,.8);let z=.5+.5*Math.sin(t*.89+phase);ellipse(ctx,x,y-h*z,r+1.5,ry+1,0,l,.77,1.9);trace(ctx,[[x-8,top-ry],[x-8,top-ry-9],[x+5,top-ry-9]],c,1.35,.9);circle(ctx,x+5,top-ry-9,2+l.length*.08,l,.65+.24*Math.sin(t+phase))}
function scan(ctx,x,y,w,h,d,t){let p=.5+.5*Math.sin(t*.8);let sy=y+h*p;let g=ctx.createLinearGradient(x,sy-16,x,sy+16);g.addColorStop(0,rgba(d.accent,0));g.addColorStop(.5,rgba(d.accent,.15));g.addColorStop(1,rgba(d.accent,0));ctx.fillStyle=g;ctx.fillRect(x,sy-16,w,32);trace(ctx,[[x,sy],[x+w,sy]],d.accent2,1.7,.64)}
function flame(ctx,x,y,s,d,t){ctx.save();ctx.translate(x,y);ctx.scale(s,s);let g=ctx.createLinearGradient(0,-45,0,45);g.addColorStop(0,rgba(d.accent2,.95));g.addColorStop(1,rgba(d.accent,.55));ctx.beginPath();ctx.moveTo(-5,-48);ctx.bezierCurveTo(12+Math.sin(t*2)*8,-35,26,-8,13,-4);ctx.bezierCurveTo(28,-7,32,10,24,25);ctx.bezierCurveTo(16,42,-18,43,-28,22);ctx.bezierCurveTo(-38,5,-20,-10,-16,-23);ctx.bezierCurveTo(-13,-8,-3,-13,-5,-48);ctx.fillStyle=g;ctx.fill();ctx.beginPath();ctx.moveTo(2,-5);ctx.bezierCurveTo(22,21,6,33,-5,28);ctx.bezierCurveTo(-17,21,-11,8,2,-5);ctx.fillStyle=rgba(d.bg,.76);ctx.fill();ctx.restore()}
function dash(ctx,path,d,t){trace(ctx,path,d.accent,.85,.4);let lengths=[],sum=0;for(let i=1;i<path.length;i++){sum+=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]);lengths.push(sum)}for(let j=0;j<4;j++){let q=((t*.22+j/4)%1)*sum,i=lengths.findIndex(n=>n>=q);if(i<0)i=lengths.length-1;let f=(q-(lengths[i-1]||0))/(lengths[i]-(lengths[i-1]||0));let x=mix(path[i][0],path[i+1][0],f),y=mix(path[i][1],path[i+1][1],f);circle(ctx,x,y,2.7,d.accent2,.94);halo(ctx,x,y,12,d.accent2,.11)}}

// Seven abstract functional pictograms, not statutory symbols or actual processing outcomes.
// intake, quantity, facility, law, review, deadline, record
const WF_KEYS=['intake','quantity','facility','law','review','deadline','record'];
const WF_LABELS=['접수','수량','시설','법령','검토','기한','기록'];
function wfSymbol(ctx,k,x,y,size,d,alpha=1){
 ctx.save();ctx.translate(x,y);ctx.scale(size/32,size/32);const c=d.accent2;
 const line=(p,w=1.65,cl=false)=>trace(ctx,p,c,w,alpha,cl);
 const ring=(a,b,r,w=1.5)=>ellipse(ctx,a,b,r,r,0,c,alpha,w);
 if(k==='intake'){
  line([[-10,-13],[3,-13],[10,-6],[10,13],[-10,13]],1.6,true);line([[3,-13],[3,-6],[10,-6]]);
  line([[-5,0],[5,0]]);line([[0,-5],[0,5]]);line([[-5,9],[5,9]],1.2);
 }else if(k==='quantity'){
  line([[11,-12],[-10,-12],[0,0],[-10,12],[11,12]],2);line([[6,-12],[11,-12],[11,-8]],1.2);line([[11,8],[11,12]],1.2);
 }else if(k==='facility'){
  ellipse(ctx,0,-8,11,4,0,c,alpha,1.5);line([[-11,-8],[-11,9]]);line([[11,-8],[11,9]]);
  ctx.beginPath();ctx.ellipse(0,9,11,4,0,0,Math.PI);ctx.strokeStyle=rgba(c,alpha);ctx.lineWidth=1.5;ctx.stroke();
  line([[-11,3],[11,3]],1.1);line([[0,-12],[0,-15],[5,-15]],1.25);
 }else if(k==='law'){
  line([[0,-9],[-6,-12],[-13,-11],[-13,11],[-6,10],[0,13],[6,10],[13,11],[13,-11],[6,-12],[0,-9]],1.6);
  line([[0,-9],[0,13]],1.3);for(let j=0;j<2;j++){line([[-10,-5+j*6],[-4,-4+j*6]],1.2);line([[4,-4+j*6],[10,-5+j*6]],1.2)}
 }else if(k==='review'){
  line([[-7,-12],[-11,-12],[-11,13],[11,13],[11,-12],[7,-12]],1.6);
  line([[-6,-15],[6,-15],[6,-9],[-6,-9]],1.4,true);
  line([[-6,1],[-1,6],[7,-3]],2.1);line([[-6,9],[6,9]],1.1);
 }else if(k==='deadline'){
  ring(0,0,12);line([[0,-8],[0,1],[6,5]],1.9);
  for(let i=0;i<4;i++){let a=i*TAU/4;line([[9*Math.cos(a),9*Math.sin(a)],[11*Math.cos(a),11*Math.sin(a)]],1)}
 }else if(k==='record'){
  line([[-12,-9],[-6,-9],[-3,-13],[12,-13],[12,11],[-12,11]],1.6,true);
  line([[-12,-4],[12,-4]],1.5);line([[-5,2],[6,2]],1.4);line([[-5,6],[4,6]],1.2);
 }
 ctx.restore();
}
// Text-free artwork in this edition. Caption and UI are kept outside the canvas.
function wfLabel(){}
function pulse(t,i,period=8){let f=((t/period-i/7)%1+1)%1;return Math.pow(.5+.5*Math.cos(f*TAU),7)}
function wfNode(ctx,i,x,y,r,d,q=.4,kind='round',label=true){
 const c=d.accent,l=d.accent2;
 halo(ctx,x,y,r*1.8,c,.15*q);
 if(kind==='hex'){let pts=Array.from({length:6},(_,j)=>[x+r*Math.cos(j*TAU/6-Math.PI/2),y+r*Math.sin(j*TAU/6-Math.PI/2)]);outline(ctx,pts,c,d.end,.93,1.1);outline(ctx,pts.map(([a,b])=>[mix(x,a,.85),mix(y,b,.85)]),l,c,.10+.16*q,.75)}
 else if(kind==='card'){let g=ctx.createLinearGradient(x-r,y-r,x+r,y+r);g.addColorStop(0,rgba(d.end,.98));g.addColorStop(1,rgba(d.bg,.98));ctx.beginPath();ctx.roundRect(x-r,y-r,r*2,r*2,7);ctx.fillStyle=g;ctx.fill();ctx.strokeStyle=rgba(c,.42+.55*q);ctx.lineWidth=1.05+q*.75;ctx.stroke();if(q>.1){ctx.save();ctx.beginPath();ctx.roundRect(x-r+1,y-r+1,r*2-2,r*2-2,6);ctx.clip();halo(ctx,x-r*.25,y-r*.4,r*1.55,c,.27*q);ctx.restore()}}
 else{circle(ctx,x,y,r,d.end,.97);ellipse(ctx,x,y,r,r,0,c,.5+.48*q,1.1+q);ellipse(ctx,x,y,r-4,r-4,0,c,.16+.22*q,.7)}
 wfSymbol(ctx,WF_KEYS[i],x,y,r*1.12,d,.88+.12*q);
 
}
function wfPath(ctx,pts,d,t,offset=0,width=1.2){
 const c=d.accent,l=d.accent2;trace(ctx,pts,c,width,.42);
 let lens=[],len=0;for(let i=1;i<pts.length;i++){len+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);lens.push(len)}
 for(let j=0;j<3;j++){let z=((t*.12+offset-j*.035)%1+1)%1*len;let k=lens.findIndex(v=>v>=z);if(k<0)k=lens.length-1;let a=k?lens[k-1]:0,f=(z-a)/(lens[k]-a||1);let x=mix(pts[k][0],pts[k+1][0],f),y=mix(pts[k][1],pts[k+1][1],f);circle(ctx,x,y,1.6+(2-j)*.5,j===0?l:c,.82-j*.16);if(j===0)halo(ctx,x,y,10,c,.21)}
}
function wfShield(ctx,x,y,r,d,t){
 let pts=[[0,-r],[r*.82,-r*.62],[r*.73,r*.22],[r*.46,r*.67],[0,r],[-r*.46,r*.67],[-r*.73,r*.22],[-r*.82,-r*.62]].map(([a,b])=>[a+x,b+y]);
 shade(ctx,pts,d,.28);outline(ctx,pts.map(([a,b])=>[mix(x,a,.88),mix(y,b,.88)]),d.accent2,d.accent,.06,1.2);flame(ctx,x,y-r*.04,r*.011,d,t);
}

// Sculptural, text-free conceptual material and protection imagery.
function project3(p,t,tilt=.35,scale=1){
 let [x,y,z]=p;const c=Math.cos(t),s=Math.sin(t),ct=Math.cos(tilt),st=Math.sin(tilt);
 let X=x*c+z*s,Z=-x*s+z*c,Y=y*ct-Z*st;Z=y*st+Z*ct;
 const pers=370/(370-Z);return [X*pers*scale,Y*pers*scale,Z];
}
function polyGrad(ctx,pts,d,a=.4,b=.15,w=1){
 const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);let g=ctx.createLinearGradient(Math.min(...xs),Math.min(...ys),Math.max(...xs)+.01,Math.max(...ys)+.01);
 g.addColorStop(0,rgba(d.accent2,a));g.addColorStop(.47,rgba(d.accent,b));g.addColorStop(1,rgba(d.end,.48));
 ctx.beginPath();ctx.moveTo(...pts[0].slice(0,2));pts.slice(1).forEach(p=>ctx.lineTo(...p.slice(0,2)));ctx.closePath();ctx.fillStyle=g;ctx.fill();ctx.strokeStyle=rgba(d.accent2,.66);ctx.lineWidth=w;ctx.stroke();
}
function convexRender(ctx,verts,faces,d,turn,tilt,scale=1,dx=0,dy=0){
 const p=verts.map(v=>{let q=project3(v,turn,tilt,scale);return [q[0]+dx,q[1]+dy,q[2]]});
 let list=faces.map((face,i)=>({face:face.map(j=>p[j]),i,depth:face.reduce((n,j)=>n+p[j][2],0)/face.length})).sort((a,b)=>a.depth-b.depth);
 for(let f of list){let a=.22+.22*Math.sin(f.i*1.73+turn*.6)+.20*(f.depth/110+.5);polyGrad(ctx,f.face,d,clamp01(a),.11+.17*(f.i%3),.9)}
 return p;
}
function crystal(ctx,d,t,scale=1,x=0,y=0){
 const v=[[0,-101,0],[0,101,0]],faces=[];
 for(let j=0;j<6;j++){let a=j*TAU/6;v.push([64*Math.cos(a),-24,64*Math.sin(a)],[51*Math.cos(a+.22),44,51*Math.sin(a+.22)])}
 for(let j=0;j<6;j++){let a=2+j*2,b=2+((j+1)%6)*2;faces.push([0,a,b],[a,a+1,b],[b,a+1,b+1],[1,b+1,a+1])}
 return convexRender(ctx,v,faces,d,t*.36,.25+Math.sin(t*.22)*.09,scale,x,y);
}
function sphereShade(ctx,x,y,r,d,alpha=1){
 let g=ctx.createRadialGradient(x-r*.36,y-r*.42,r*.045,x,y,r);
 g.addColorStop(0,rgba(d.accent2,.93*alpha));g.addColorStop(.22,rgba(d.accent,.70*alpha));g.addColorStop(.62,rgba(d.accent,.18*alpha));g.addColorStop(.88,rgba(d.end,.74*alpha));g.addColorStop(1,rgba(d.accent2,.46*alpha));
 ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=g;ctx.fill();ctx.strokeStyle=rgba(d.accent2,.85*alpha);ctx.lineWidth=1;ctx.stroke();
}
function dropletPath(ctx,x,y,s,t=0){
 ctx.beginPath();ctx.moveTo(x+s*.04*Math.sin(t*.7),y-s*.97);ctx.bezierCurveTo(x+s*.19,y-s*.62,x+s*.72,y-s*.17,x+s*.68,y+s*.29);ctx.bezierCurveTo(x+s*.63,y+s*.82,x-s*.61,y+s*.86,x-s*.68,y+s*.29);ctx.bezierCurveTo(x-s*.72,y-s*.17,x-s*.21,y-s*.62,x+s*.04*Math.sin(t*.7),y-s*.97);ctx.closePath();
}
function glassDrop(ctx,x,y,s,d,t){
 dropletPath(ctx,x,y,s,t);let g=ctx.createLinearGradient(x-s,y-s,x+s,y+s);
 g.addColorStop(0,rgba(d.accent2,.78));g.addColorStop(.40,rgba(d.accent,.21));g.addColorStop(.73,rgba(d.accent,.58));g.addColorStop(1,rgba(d.end,.42));ctx.fillStyle=g;ctx.fill();ctx.strokeStyle=rgba(d.accent2,.86);ctx.lineWidth=1.6;ctx.stroke();
 ctx.save();dropletPath(ctx,x,y,s,t);ctx.clip();for(let j=0;j<5;j++){let p=[];for(let i=0;i<=50;i++){let X=x+s*(-.8+1.6*i/50);p.push([X,y+s*(-.10+j*.17+.12*Math.sin(i*.15+t*1.1+j*.7))])}trace(ctx,p,d.accent2,j===4?1.6:.8,.30+j*.11)}ctx.restore();
 ctx.beginPath();ctx.moveTo(x-s*.14,y-s*.60);ctx.bezierCurveTo(x-s*.40,y-s*.27,x-s*.54,y-s*.02,x-s*.51,y+s*.22);ctx.strokeStyle=rgba(d.accent2,.82);ctx.lineWidth=1.7;ctx.stroke();
}
function arcLine(ctx,x,y,r,a,b,c,width,alpha){
 ctx.beginPath();ctx.arc(x,y,r,a,b);ctx.strokeStyle=rgba(c,alpha);ctx.lineWidth=width;ctx.stroke();
}
function tiltedRing(ctx,r,tilt,rot,d,alpha=1,depth=0){
 let pts=[];for(let j=0;j<=144;j++){let a=j*TAU/144;pts.push(orbit(a,r,r*tilt,rot))}
 let first=depth===1?pts.slice(0,73):depth===-1?pts.slice(72):pts;trace(ctx,first,d.accent,8,.075*alpha);trace(ctx,first,d.accent2,1.2,.72*alpha);trace(ctx,first.map(([x,y])=>[x*1.025,y*1.025]),d.accent,.9,.42*alpha);
}
function volumetricFlame(ctx,x,y,s,d,t){
 ctx.save();ctx.translate(x,y);ctx.scale(s,s);
 // Sculpted continuous ribbons, broad at the base and tapering upwards.
 for(let j=0;j<7;j++){
  let a=j*.85,ph=t*.73+a;
  const pts=[];for(let i=0;i<=80;i++){let u=i/80,X=(24*Math.sin(u*Math.PI*1.17+ph*.25)+13*Math.sin(u*TAU+ph))*Math.sin(Math.PI*u)+12*j-36,Y=64-177*u;let W=(13+5*Math.cos(j))*Math.sin(Math.PI*u)**.70;pts.push({X,Y,W})}
  let g=ctx.createLinearGradient(-55,-118,48,68);g.addColorStop(0,rgba(d.accent2,.55));g.addColorStop(.38,rgba(d.accent,.13));g.addColorStop(.72,rgba(d.accent2,.65));g.addColorStop(1,rgba(d.accent,.07));
  ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p.X+p.W,p.Y):ctx.moveTo(p.X+p.W,p.Y));pts.slice().reverse().forEach(p=>ctx.lineTo(p.X-p.W,p.Y));ctx.closePath();ctx.fillStyle=g;ctx.fill();ctx.strokeStyle=rgba(d.accent2,.48+j*.045);ctx.lineWidth=.65;ctx.stroke();
 }
 ctx.restore();
}
const painters={
 tankfield(ctx,t,d){halo(ctx,0,-10,120,d.accent,.12);floor(ctx,d);tank(ctx,-57,19,68,98,d,t,1);tank(ctx,49,16,80,104,d,t,2);tank(ctx,-78,63,77,83,d,t,3);tank(ctx,39,76,95,112,d,t,4);let a=t*.63;ellipse(ctx,0,55,139,46,0,d.accent,.3,1);dotTrail(ctx,v=>orbit(v,139,46,0).map((n,i)=>n+(i?55:0)),a,d.accent,d.accent2);},
 hologram(ctx,t,d){
  const c=d.accent,l=d.accent2;halo(ctx,0,0,123,c,.105);let r=76,ry=24,top=-72,bot=75;
  ellipse(ctx,0,bot+13,120,34,0,c,.28,1);ellipse(ctx,0,bot+13,97,28,0,c,.17,1);
  for(let i=0;i<7;i++){let a=i*TAU/7+t*.13;let x=r*Math.cos(a);trace(ctx,[[x,top+ry*Math.sin(a)],[x,bot+ry*Math.sin(a)]],c,.78,.36)}
  const g=ctx.createLinearGradient(-r,0,r,0);g.addColorStop(0,rgba(c,.06));g.addColorStop(.5,rgba(l,.2));g.addColorStop(1,rgba(c,.1));ctx.beginPath();ctx.moveTo(-r,top);ctx.lineTo(-r,bot);ctx.ellipse(0,bot,r,ry,0,Math.PI,0,true);ctx.lineTo(r,top);ctx.ellipse(0,top,r,ry,0,0,Math.PI,true);ctx.closePath();ctx.fillStyle=g;ctx.fill();ctx.strokeStyle=rgba(c,.8);ctx.stroke();
  for(let i=0;i<=12;i++)ellipse(ctx,0,mix(top,bot,i/12),r,ry,0,c,i%3===0?.58:.16,i%3===0?1.1:.7)
  for(let j=0;j<3;j++){let q=(t*.17+j/3)%1,y=mix(bot,top,q);ellipse(ctx,0,y,r+6,ry+3,0,l,.92*Math.sin(Math.PI*q),2.1);halo(ctx,0,y,80,c,.08*Math.sin(Math.PI*q))}
  for(let i=0;i<4;i++){let y=-59+i*43,side=i%2?1:-1,x=side*(r+6);let p=[[x,y],[side*105,y-12],[side*141,y-12]];trace(ctx,p,c,1,.56);circle(ctx,side*141,y-12,2.6,l,.65+.25*Math.sin(t+i));}
  ellipse(ctx,0,top,r,ry,0,l,.9,1.8);trace(ctx,[[-13,top-ry],[-13,top-ry-13],[10,top-ry-13]],c,1.5,.95);
  dotTrail(ctx,a=>orbit(a,120,34,0).map((v,i)=>v+(i?bot+13:0)),t*.6,c,l);
 },
 liquidgold(ctx,t,d){
  const c=d.accent,l=d.accent2;halo(ctx,0,5,118,c,.18);ctx.save();ctx.translate(0,Math.sin(t*.8)*5);
  function drop(){ctx.beginPath();ctx.moveTo(0,-103);ctx.bezierCurveTo(19,-65,77,-24,77,25);ctx.bezierCurveTo(77,87,16,105,-22,91);ctx.bezierCurveTo(-61,80,-80,51,-77,18);ctx.bezierCurveTo(-73,-23,-20,-68,0,-103);ctx.closePath()}
  let g=ctx.createLinearGradient(-70,-65,80,95);g.addColorStop(0,rgba(l,.68));g.addColorStop(.4,rgba(c,.22));g.addColorStop(.7,rgba(l,.45));g.addColorStop(1,rgba(c,.07));drop();ctx.fillStyle=g;ctx.fill();ctx.save();drop();ctx.clip();
  for(let i=0;i<12;i++){let y=-45+i*12;let pts=[];for(let j=0;j<50;j++){let x=-90+j*3.7;pts.push([x,y+11*Math.sin(x*.038+t*1.2+i*.42)+5*Math.sin(x*.085-t*.8)])}trace(ctx,pts,i%3===0?l:c,i%3===0?1.5:.8,i%3===0?.7:.32)}
  for(let i=0;i<22;i++){let x=53*Math.sin(i*2.39+t*.7),y=((i*17-t*15)%145+145)%145-55;circle(ctx,x,y,1.6+i%3*.55,l,.30+.28*Math.sin(i+t))}
  ctx.restore();drop();ctx.strokeStyle=rgba(l,.87);ctx.lineWidth=1.8;ctx.stroke();ctx.beginPath();ctx.moveTo(-19,-67);ctx.bezierCurveTo(-48,-28,-66,5,-60,31);ctx.strokeStyle=rgba(l,.9);ctx.lineWidth=2.7;ctx.stroke();ctx.restore();
  for(let j=0;j<3;j++)ellipse(ctx,0,100,47+j*23,12+j*5,0,c,.26-j*.05,1);dotTrail(ctx,a=>orbit(a,127,30,-.41),t*.7,c,l);
 },
 sphere(ctx,t,d){
  const c=d.accent,l=d.accent2;halo(ctx,0,-12,125,c,.14);floor(ctx,d);let cy=-12,r=81;for(let x of [-53,-20,36,59])trace(ctx,[[x,cy+55],[x*1.12,94],[x*1.12+9,94]],c,2.6,.68);
  const g=ctx.createRadialGradient(-34,-54,6,10,cy,r+9);g.addColorStop(0,rgba(l,.78));g.addColorStop(.42,rgba(c,.32));g.addColorStop(.84,rgba(c,.13));g.addColorStop(1,rgba(c,.42));ctx.beginPath();ctx.arc(0,cy,r,0,TAU);ctx.fillStyle=g;ctx.fill();ctx.strokeStyle=rgba(l,.92);ctx.lineWidth=1.7;ctx.stroke();
  ctx.save();ctx.beginPath();ctx.arc(0,cy,r,0,TAU);ctx.clip();for(let i=-3;i<=3;i++){let y=i*23;let rx=Math.sqrt(r*r-y*y);ellipse(ctx,0,cy+y,rx,rx*.28,0,c,.33,.9)}for(let i=0;i<6;i++){let x=Math.cos(t*.24+i*Math.PI/3)*r;ellipse(ctx,0,cy,Math.max(1,Math.abs(x)),r,0,l,.23,.8)}
  let beam=cy+67*Math.sin(t*.8);ellipse(ctx,0,beam,Math.sqrt(Math.max(1,r*r-(beam-cy)**2)),8,0,l,.9,2);ctx.restore();
  ellipse(ctx,0,cy,118,35,-.43,c,.42,1.1);dotTrail(ctx,a=>orbit(a,118,35,-.43).map((v,i)=>v+(i?cy:0)),t*.65,c,l);trace(ctx,[[0,cy-r],[0,cy-r-13],[15,cy-r-13]],c,1.6,.95);circle(ctx,15,cy-r-13,2.6,l,.85);
 },
 atlas(ctx,t,d){
  const c=d.accent,l=d.accent2;halo(ctx,0,0,130,c,.12);let rad=41;
  function hex(x,y,r){return Array.from({length:6},(_,i)=>[x+r*Math.cos(Math.PI/3*i+Math.PI/6),y+r*Math.sin(Math.PI/3*i+Math.PI/6)])}
  for(let i=0;i<6;i++){let a=i*TAU/6-Math.PI/2;let x=78*Math.cos(a),y=78*Math.sin(a);let p=hex(x,y,rad);let q=(.5+.5*Math.sin(t*1.25-i*1.05));shade(ctx,p,d,.12+.38*q);outline(ctx,hex(x,y,rad-4),c,c,.025+.1*q,1);ctx.save();ctx.translate(x,y);
   if(i===0)flame(ctx,0,0,.43,d,t);else if(i===1){for(let k=0;k<3;k++){let a=t*.40+k*TAU/3;ellipse(ctx,0,0,20,7,a,l,.8,1.4)}circle(ctx,0,0,3,l,.95)}
   else if(i===2){for(let k=0;k<7;k++)circle(ctx,13*Math.cos(k*TAU/7+t*.3),13*Math.sin(k*TAU/7+t*.3),3,l,.78);circle(ctx,0,0,5,c,.9)}
   else if(i===3){for(let k=0;k<3;k++){let y=-9+k*9;trace(ctx,[[-18,y],[-8,y-3],[4,y+3],[17,y]],l,1.8,.8)}}
   else if(i===4){let s=15+Math.sin(t)*2;outline(ctx,[[0,-s],[s,0],[0,s],[-s,0]],l,c,.23,1.6);trace(ctx,[[-10,0],[10,0]],l,1.7,.8)}
   else{for(let k=0;k<5;k++){let a=k*TAU/5+t*.35;trace(ctx,[[0,0],[17*Math.cos(a),17*Math.sin(a)]],l,1.5,.85)}circle(ctx,0,0,5,l,.8)}
   ctx.restore();
  }shade(ctx,hex(0,0,31),d,.4);outline(ctx,hex(0,0,23),l,c,.08,1.5);circle(ctx,0,0,5,l,.85);ellipse(ctx,0,0,127,127,0,c,.18,.8);
 },
 vault(ctx,t,d){
  const c=d.accent,l=d.accent2;halo(ctx,0,5,125,c,.13);
  ellipse(ctx,0,55,124,42,0,c,.55,1.4);ellipse(ctx,0,55,113,36,0,c,.2,1);ellipse(ctx,0,55,86,28,0,l,.18,1);
  let a=t*.28;let drums=Array.from({length:6},(_,i)=>({a:a+i*TAU/6})).sort((a,b)=>Math.sin(a.a)-Math.sin(b.a));
  for(let o of drums){let x=101*Math.cos(o.a),y=52+32*Math.sin(o.a),k=.88+.15*Math.sin(o.a);let w=46*k,h=74*k;
   tank(ctx,x,y,w,h,d,t,o.a);let yy=y-h*.43;outline(ctx,[[x,yy-8],[x+8,yy],[x,yy+8],[x-8,yy]],l,d.bg,.58,1.2)}
  let wave=t*.7;dotTrail(ctx,p=>orbit(p,124,42,0).map((v,i)=>v+(i?55:0)),wave,c,l);ellipse(ctx,0,-32,76,25,0,c,.15,1);
 },
 flowcircuit(ctx,t,d){
  const c=d.accent,l=d.accent2;halo(ctx,0,0,132,c,.13);const radius=51;
  for(let j=0;j<3;j++){let a=j*TAU/3-Math.PI/2;let x=113*Math.cos(a),y=100*Math.sin(a);let pts=[[x,y],[x*.73,y*.73],[radius*Math.cos(a),radius*Math.sin(a)]];trace(ctx,pts,c,12,.2);trace(ctx,pts,c,8,.36);trace(ctx,pts,l,1,.78);dash(ctx,pts,d,t+j*.32);circle(ctx,x,y,17,d.end,.9);ellipse(ctx,x,y,17,17,0,c,.9,1.8);ctx.save();ctx.translate(x,y);ctx.rotate(t*.6+j*2);for(let k=0;k<4;k++){let a=k*TAU/4;trace(ctx,[[0,0],[12*Math.cos(a),12*Math.sin(a)]],l,2,.88)}ctx.restore();circle(ctx,x,y,3,l,.95)}
  ellipse(ctx,0,0,58,58,0,c,.24,5);circle(ctx,0,0,52,d.end,.86);ellipse(ctx,0,0,52,52,0,l,.8,1.7);for(let i=0;i<=30;i++){let a=Math.PI*.78+i/30*Math.PI*1.44;trace(ctx,[[42*Math.cos(a),42*Math.sin(a)],[47*Math.cos(a),47*Math.sin(a)]],c,i%5===0?1.7:.8,i%5===0?.9:.5)}
  let a=Math.PI*(1.5+.5*Math.sin(t*.8));trace(ctx,[[0,0],[38*Math.cos(a),38*Math.sin(a)]],l,2,.95);circle(ctx,0,0,4,l,.95);for(let j=0;j<3;j++)circle(ctx,-12+j*12,23,2.5,l,.5+.4*Math.sin(t*1.2+j));
  ellipse(ctx,0,0,78,78,0,c,.17,1);dotTrail(ctx,v=>orbit(v,78,78,0),t*.5,c,l);
 },
 subsurface(ctx,t,d){
  const c=d.accent,l=d.accent2;halo(ctx,0,15,135,c,.11);const top=[[-138,-43],[-20,-83],[138,-42],[20,0]];
  shade(ctx,top,d,.2);outline(ctx,[[-138,-43],[20,0],[20,101],[-138,56]],c,c,.07,1.3);outline(ctx,[[20,0],[138,-42],[138,58],[20,101]],c,c,.11,1.3);
  for(let j=0;j<4;j++){let yy=14+j*22;trace(ctx,[[-137,-43+yy],[20,yy],[138,-42+yy]],c,.8,.28)}
  ctx.save();ctx.translate(-5,29);ctx.rotate(.235);let g=ctx.createLinearGradient(0,-31,0,34);g.addColorStop(0,rgba(l,.5));g.addColorStop(.45,rgba(c,.37));g.addColorStop(1,rgba(c,.1));ctx.beginPath();ctx.roundRect(-98,-31,193,66,32);ctx.fillStyle=g;ctx.fill();ctx.strokeStyle=rgba(l,.9);ctx.lineWidth=1.8;ctx.stroke();ellipse(ctx,-66,2,32,32,0,l,.45,1.1);ellipse(ctx,60,2,32,32,0,c,.28,1);
  ctx.save();ctx.beginPath();ctx.roundRect(-98,-31,193,66,32);ctx.clip();let scanX=87*Math.sin(t*.85);let beam=ctx.createLinearGradient(scanX-15,0,scanX+15,0);beam.addColorStop(0,rgba(c,0));beam.addColorStop(.5,rgba(l,.46));beam.addColorStop(1,rgba(c,0));ctx.fillStyle=beam;ctx.fillRect(scanX-15,-35,30,74);trace(ctx,[[scanX,-35],[scanX,39]],l,1.5,.8);ctx.restore();ctx.restore();
  trace(ctx,[[-37,-5],[-37,-49],[-20,-56]],l,3,.8);circle(ctx,-20,-56,4,l,.85);ellipse(ctx,0,-39,121,34,0,c,.16);let a=t*.55;dotTrail(ctx,v=>orbit(v,121,34,-.03).map((v,i)=>v+(i?-39:0)),a,c,l);
 },
 mobiletank(ctx,t,d){
  const c=d.accent,l=d.accent2;halo(ctx,-4,0,130,c,.1);let b=4*Math.sin(t*.9);ctx.save();ctx.translate(0,b);let g=ctx.createLinearGradient(0,-57,0,45);g.addColorStop(0,rgba(l,.48));g.addColorStop(.23,rgba(c,.25));g.addColorStop(.68,rgba(l,.12));g.addColorStop(1,rgba(c,.31));ctx.beginPath();ctx.roundRect(-137,-55,194,86,40);ctx.fillStyle=g;ctx.fill();ctx.strokeStyle=rgba(l,.9);ctx.lineWidth=1.4;ctx.stroke();ellipse(ctx,-98,-12,39,41,0,l,.29,1);for(let j=0;j<3;j++){let x=-50+j*36;trace(ctx,[[x,-53],[x,29]],l,.8,.38)}
  outline(ctx,[[65,-40],[106,-40],[132,-16],[132,31],[65,31]],c,c,.26,1.3);outline(ctx,[[73,-33],[101,-33],[120,-14],[73,-14]],l,d.end,.65,1.3);trace(ctx,[[-124,41],[127,41]],c,4,.7);for(let x of [-91,-34,105]){circle(ctx,x,47,18,d.bg,1);ellipse(ctx,x,47,18,18,0,c,.87,1.9);for(let j=0;j<6;j++){let a=t*1.3+j*TAU/6;trace(ctx,[[x,47],[x+12*Math.cos(a),47+12*Math.sin(a)]],l,1.1,.74)}circle(ctx,x,47,3.5,l,.85)}
  outline(ctx,[[-22,-32],[-4,-14],[-22,4],[-40,-14]],l,d.bg,.42,1.3);flame(ctx,-22,-14,.28,d,t);scan(ctx,-133,-54,186,80,d,t*.8);circle(ctx,132,15,3,l,.85);ctx.restore();
  for(let j=0;j<3;j++){let y=83+j*12;trace(ctx,[[-144,y],[144,y]],c,.7,.22);for(let k=0;k<8;k++){let x=((k*49-t*34)%392+392)%392-196;trace(ctx,[[x,y],[x+15,y]],l,1,.42)}}
 },
 envelope(ctx,t,d){
  const c=d.accent,l=d.accent2;halo(ctx,0,-5,134,c,.15);let pts=[[0,-96],[80,-60],[72,27],[44,69],[0,100],[-44,69],[-72,27],[-80,-60]];
  for(let i=0;i<4;i++){let k=1.02+((t*.11+i*.25)%1)*.38;trace(ctx,pts.map(([x,y])=>[x*k,y*k]),c,.9,.30*(1-(k-1.02)/.38),true)}
  shade(ctx,pts,d,.28);outline(ctx,pts.map(([x,y])=>[x*.87,y*.87]),l,c,.06,1.8);
  ctx.save();ctx.beginPath();ctx.moveTo(...pts[0]);pts.slice(1).forEach(p=>ctx.lineTo(...p));ctx.closePath();ctx.clip();for(let j=0;j<9;j++){let y=-85+j*20;trace(ctx,[[-85,y],[85,y]],c,.6,.1)}scan(ctx,-82,-94,164,191,d,t*.78);ctx.restore();
  flame(ctx,0,-6,1.35,d,t);trace(ctx,[[-27,56],[-9,70],[27,43]],l,3,.85);
  ellipse(ctx,0,0,125,37,-.28,c,.23,1);dotTrail(ctx,a=>orbit(a,125,37,-.28),t*.6,c,l);
 },
 precision(ctx,t,d){
  const c=d.accent,l=d.accent2;halo(ctx,-10,-4,128,c,.14);tank(ctx,-28,79,103,145,d,t,1);
  let x=32+13*Math.sin(t*.45),y=-20+13*Math.cos(t*.55);circle(ctx,x,y,58,d.bg,.72);ellipse(ctx,x,y,58,58,0,c,.8,4.3);ellipse(ctx,x,y,50,50,0,l,.8,1.2);ellipse(ctx,x,y,40,40,0,c,.28,.7);
  ctx.save();ctx.beginPath();ctx.arc(x,y,49,0,TAU);ctx.clip();
  for(let j=0;j<8;j++){let p=y-45+j*12;trace(ctx,[[x-51,p],[x+51,p]],c,.8,.18)}for(let j=0;j<8;j++){let p=x-45+j*12;trace(ctx,[[p,y-51],[p,y+51]],c,.8,.18)}
  for(let j=0;j<5;j++){let a=t*.52+j*TAU/5,rr=30;let px=x+rr*Math.cos(a),py=y+rr*Math.sin(a);circle(ctx,px,py,3,l,.82);halo(ctx,px,py,12,c,.16)}trace(ctx,[[x-49,y],[x+49,y]],l,1.3,.65);trace(ctx,[[x,y-49],[x,y+49]],l,1.3,.65);circle(ctx,x,y,5,c,.7);ctx.restore();
  trace(ctx,[[x+42,y+42],[x+76,y+76]],c,14,.36);trace(ctx,[[x+42,y+42],[x+76,y+76]],l,3,.8);
  for(let j=0;j<3;j++){let yy=-83+j*25;let alpha=.55+.35*Math.sin(t*1.1+j);trace(ctx,[[-126,yy],[-111,yy],[-97,yy+8]],c,1,.55);circle(ctx,-126,yy,3,l,alpha);trace(ctx,[[-123,yy-1],[-120,yy+3],[-114,yy-5]],l,1.2,alpha)}
 }

,
 workorbit(ctx,t,d){
  const c=d.accent,l=d.accent2;halo(ctx,0,0,135,c,.13);ellipse(ctx,0,0,119,105,0,c,.37,1.1);ellipse(ctx,0,0,99,85,0,c,.15,.9);ellipse(ctx,0,0,64,56,0,l,.35,1.1);
  let pos=WF_KEYS.map((_,i)=>{let a=-Math.PI/2+i*TAU/7;return [111*Math.cos(a),96*Math.sin(a)]});
  for(let i=0;i<7;i++){let [x,y]=pos[i];wfPath(ctx,[[x*.42,y*.42],[x*.71,y*.71],[x,y]],d,t,i/7)}
  for(let j=0;j<2;j++)dotTrail(ctx,a=>orbit(a,119,105,0),t*.47+j*Math.PI,c,l);
  wfShield(ctx,0,1,47,d,t);
  for(let i=0;i<7;i++)wfNode(ctx,i,...pos[i],23,d,pulse(t,i),'round',true);
  for(let i=0;i<12;i++){let a=i*TAU/12+t*.1;trace(ctx,[[54*Math.cos(a),47*Math.sin(a)],[58*Math.cos(a),51*Math.sin(a)]],l,1,.47)}
 },
 goldenroute(ctx,t,d){
  const c=d.accent,l=d.accent2;halo(ctx,0,-2,130,c,.10);
  // One winding path, conceptual overview rather than a prescribed sequence.
  let p=[[-105,-86],[0,-86],[105,-86],[105,0],[0,0],[-105,0],[-105,86],[0,86],[105,86]];
  trace(ctx,p,c,12,.08);trace(ctx,p,c,6,.15);wfPath(ctx,p,d,t,0,1.8);
  let pos=p.slice(0,7);pos[6]=[-105,86]; // finish as file output at the final right node
  pos[6]=[105,86];
  for(let i=0;i<7;i++)wfNode(ctx,i,...pos[i],25,d,pulse(t,i,9),'card',true);
  let q=pulse(t,6,9);circle(ctx,-105,86,5,l,.3+q*.6);trace(ctx,[[0,86],[13,86],[18,81]],l,1.4,.52);
  for(let i=0;i<21;i++){let x=-134+i*13;circle(ctx,x,123,1.4,c,.19+.50*pulse(t,i%7,9))}
 },
 commanddesk(ctx,t,d){
  const c=d.accent,l=d.accent2;halo(ctx,0,0,135,c,.12);
  rect(ctx,-140,-100,280,202,d,.055,true,12);
  trace(ctx,[[-140,-69],[140,-69]],c,1.4,.55);for(let i=0;i<3;i++)circle(ctx,-124+i*12,-85,2.8,c,.55+.28*Math.sin(t+i));
  trace(ctx,[[67,-85],[124,-85]],l,2,.5);
  let positions=[[-104,-34],[-34,-34],[36,-34],[106,-34],[-85,39],[0,39],[85,39]];
  for(let i=0;i<7;i++){let q=pulse(t,i,8);let [x,y]=positions[i];wfNode(ctx,i,x,y,i<4?26:28,d,q,'card',true);let w=24*(.2+.8*q);trace(ctx,[[x-12,y+31],[x-12+w,y+31]],l,1.8,.65)}
  trace(ctx,[[-117,83],[117,83]],c,1.2,.22);let pts=[];for(let j=0;j<55;j++){let x=-117+j*4.3;pts.push([x,83-5*Math.sin(j*.46-t*1.7)-3*Math.sin(j*.9+t)])}trace(ctx,pts,l,1.3,.70);
  let sx=-120+240*((t*.1)%1);halo(ctx,sx,83,17,c,.15);circle(ctx,sx,83,2.5,l,.78);
 },
 goldenledger(ctx,t,d){
  const c=d.accent,l=d.accent2;halo(ctx,0,0,130,c,.105);
  // A floating layered review dossier, with 7 tab icons on the margin.
  for(let j=3;j>=0;j--){let x=-86+j*11,y=-88+j*9+2*Math.sin(t*.6+j*.4);ctx.save();ctx.translate(x,y);ctx.rotate(-.12+j*.012);rect(ctx,0,0,155,180,d,.075+j*.025,true,8);ctx.restore()}
  ctx.save();ctx.translate(-85,-90);ctx.rotate(-.12);let g=ctx.createLinearGradient(0,0,155,180);g.addColorStop(0,rgba(d.end,.95));g.addColorStop(1,rgba(d.bg,.98));ctx.beginPath();ctx.roundRect(0,0,155,180,8);ctx.fillStyle=g;ctx.fill();ctx.strokeStyle=rgba(c,.85);ctx.lineWidth=1.6;ctx.stroke();
  wfSymbol(ctx,'review',76,34,33,d);trace(ctx,[[23,59],[132,59]],l,1,.4);
  for(let i=0;i<7;i++){let y=72+i*13,q=pulse(t,i,10);circle(ctx,25,y,3.2,c,.38+.58*q);trace(ctx,[[35,y],[90+(i%3)*13,y]],c,1.5,.33+q*.56);if(q>.2)trace(ctx,[[21,y],[24,y+2],[29,y-3]],l,1.2,q)}
  ctx.restore();
  for(let i=0;i<7;i++){let side=i%2?1:-1,j=Math.floor(i/2),x=side*119,y=-92+j*57+(side===1?24:0),q=pulse(t,i,10);wfPath(ctx,[[side*78,y],[x,y]],d,t,i/7);wfNode(ctx,i,x,y,22,d,q,'card',true)}
 },
 facilitynexus(ctx,t,d){
  const c=d.accent,l=d.accent2;halo(ctx,0,0,135,c,.12);floor(ctx,d);
  tank(ctx,-14,45,80,100,d,t,.5);tank(ctx,40,72,58,76,d,t,2.2);ellipse(ctx,3,66,83,27,0,c,.44,1.1);
  dotTrail(ctx,a=>orbit(a,83,27,0).map((v,i)=>v+(i?66:3)),t*.6,c,l);
  let pos=[[-117,-86],[0,-102],[-117,0],[117,-86],[-117,86],[117,0],[117,86]];
  // Facility at center; the other six functions connect around it.
  pos[2]=[0,-12];for(let i of [0,1,3,4,5,6]){let [x,y]=pos[i];wfPath(ctx,[[x,y],[x*.62,y*.62],[x*.28,y*.3+6]],d,t,i*.16)}
  for(let i of [0,1,3,4,5,6])wfNode(ctx,i,...pos[i],23,d,pulse(t,i),'hex',true);
  wfLabel(ctx,2,8,108,d,.92);
 },
 decisioncore(ctx,t,d){
  const c=d.accent,l=d.accent2;halo(ctx,0,0,134,c,.15);
  let left=[[-112,-75],[-112,0],[-112,75]],right=[[112,-75],[112,0],[112,75]];
  for(let i=0;i<3;i++){
   let y=left[i][1];wfPath(ctx,[[-86,y],[-52,y],[-52,0],[-30,0]],d,t,i*.2,1.5);
   wfPath(ctx,[[30,0],[52,0],[52,y],[86,y]],d,t,i*.2+.38,1.5);
   wfNode(ctx,i,...left[i],27,d,pulse(t,i),'card',true);wfNode(ctx,i+4,...right[i],27,d,pulse(t,i+4),'card',true);
  }
  let a=t*.22;ellipse(ctx,0,0,45,45,0,c,.5,1.1);for(let i=0;i<8;i++){let a=i*TAU/8+t*.13;trace(ctx,[[40*Math.cos(a),40*Math.sin(a)],[45*Math.cos(a),45*Math.sin(a)]],l,1.2,.85)}
  wfNode(ctx,3,0,0,33,d,pulse(t,3),'hex',true);dotTrail(ctx,v=>orbit(v,45,45,0),a*2,c,l);
  trace(ctx,[[-135,114],[135,114]],c,1.1,.32);let z=-135+270*((t*.09)%1);circle(ctx,z,114,3,l,.82);halo(ctx,z,114,12,c,.2);
 },
 timecontrol(ctx,t,d){
  const c=d.accent,l=d.accent2;halo(ctx,0,0,134,c,.14);
  let center=[0,9],r=60;circle(ctx,...center,r,d.end,.79);ellipse(ctx,...center,r,r,0,c,.85,1.8);ellipse(ctx,...center,r-7,r-7,0,c,.28,1.1);
  for(let j=0;j<48;j++){let a=j*TAU/48;trace(ctx,[[center[0]+(j%4?50:46)*Math.cos(a),center[1]+(j%4?50:46)*Math.sin(a)],[center[0]+55*Math.cos(a),center[1]+55*Math.sin(a)]],l,j%4? .65:1.6,j%4?.44:.87)}
  let a=t*.55-Math.PI/2,b=t*.09-Math.PI/2;trace(ctx,[[0,9],[37*Math.cos(a),9+37*Math.sin(a)]],l,1.8,.94);trace(ctx,[[0,9],[26*Math.cos(b),9+26*Math.sin(b)]],c,3.3,.9);circle(ctx,0,9,4,l,.96);wfLabel(ctx,5,0,40,d,.95);
  let ids=[0,1,2,3,4,6];let pos=[[-113,-68],[0,-100],[113,-68],[113,68],[0,107],[-113,68]];
  let orbitP=[];for(let j=0;j<100;j++){let a=j*TAU/99;orbitP.push([128*Math.cos(a),110*Math.sin(a)+3])}trace(ctx,orbitP,c,1.1,.3);dotTrail(ctx,v=>orbit(v,128,110,0).map((n,i)=>n+(i?3:0)),t*.5,c,l);
  for(let j=0;j<6;j++){let [x,y]=pos[j],i=ids[j];wfNode(ctx,i,x,y,23,d,pulse(t,i),'round',true)}
 },
 evidencematrix(ctx,t,d){
  const c=d.accent,l=d.accent2;halo(ctx,0,0,133,c,.10);
  let pos=[[-95,-20],[0,-20],[95,-20],[0,-95],[-95,72],[0,72],[95,72]];
  const edges=[[3,0],[3,1],[3,2],[0,4],[1,4],[1,5],[2,5],[2,6],[4,6],[5,6]];
  for(let [j,e] of edges.entries()){let p=pos[e[0]],q=pos[e[1]],mid=(p[1]+q[1])/2;wfPath(ctx,[p,[p[0],mid],[q[0],mid],q],d,t,j*.16,.95)}
  for(let i=0;i<7;i++)wfNode(ctx,i,...pos[i],i===3?27:24,d,pulse(t,i,9),'card',true);
  // Underlining archive rail and evidence beam.
  trace(ctx,[[-122,110],[122,110]],c,1,.35);for(let j=0;j<5;j++)circle(ctx,-100+j*50,110,2.4,l,.28+.57*Math.sin(t*.8-j*.4)**2);
  let sy=-68+(Math.sin(t*.5)+1)*61;let g=ctx.createLinearGradient(0,sy-11,0,sy+11);g.addColorStop(0,rgba(c,0));g.addColorStop(.5,rgba(c,.1));g.addColorStop(1,rgba(c,0));ctx.fillStyle=g;ctx.fillRect(-132,sy-11,264,22);
 },
 dataprism(ctx,t,d){
  const c=d.accent,l=d.accent2;halo(ctx,0,0,130,c,.15);
  // Each layer is a conceptual data component; the seven icons are arranged as index markers.
  for(let j=6;j>=0;j--){let y=-81+j*27+Math.sin(t*.85+j*.64)*5;let w=70+j*5,h=20+j*2;let poly=[[-w,y],[0,y-h],[w,y],[0,y+h]];shade(ctx,poly,d,.10+.22*pulse(t,j));outline(ctx,poly,c,c,.05+.12*pulse(t,j),1.2);trace(ctx,[[0,y-h],[0,y+h]],l,.7,.25);circle(ctx,0,y,2.4,l,.3+.65*pulse(t,j))}
  for(let i=0;i<7;i++){let side=i%2?1:-1,j=Math.floor(i/2);let x=side*116,y=-91+j*58+(side===1?24:0);let q=pulse(t,i);wfPath(ctx,[[x,y],[side*73,y],[side*20,-81+i*27]],d,t,i/7);wfNode(ctx,i,x,y,23,d,q,'hex',true)}
  let yy=-85+166*((t*.13)%1);halo(ctx,0,yy,29,c,.2);ellipse(ctx,0,yy,58,16,0,l,.65,1.5);
 },
 infinityreview(ctx,t,d){
  const c=d.accent,l=d.accent2;halo(ctx,0,0,135,c,.11);
  // Two connected cycles, one for information entry and one for ongoing review.
  const f=a=>[118*Math.sin(a),69*Math.sin(a)*Math.cos(a)*1.8];
  let pts=[];for(let j=0;j<=160;j++)pts.push(f(j*TAU/160));trace(ctx,pts,c,15,.06);trace(ctx,pts,c,7,.16);trace(ctx,pts,l,1.2,.59);
  for(let j=0;j<2;j++)dotTrail(ctx,f,t*.55+j*Math.PI,c,l);
  let pos=[[-100,-72],[-128,0],[-100,72],[0,0],[100,-72],[128,0],[100,72]];
  for(let i=0;i<7;i++){let [x,y]=pos[i];if(i!==3)wfPath(ctx,[[x*.77,y*.77],[x,y]],d,t,i*.17);wfNode(ctx,i,x,y,i===3?31:23,d,pulse(t,i,8),i===3?'hex':'round',true)}
  ellipse(ctx,-55,0,36,27,0,c,.20,.8);ellipse(ctx,55,0,36,27,0,c,.20,.8);
  for(let i=0;i<4;i++){let p=f(t*.3+i*TAU/4);circle(ctx,p[0],p[1],2.4,l,.65)}
 }

,
 aurumflame(ctx,t,d){
  const c=d.accent,l=d.accent2;halo(ctx,0,4,132,c,.16);ellipse(ctx,0,88,75,21,0,c,.39,1.3);ellipse(ctx,0,88,96,27,0,c,.16,.9);
  // A metallic flame silhouette, made of luminous curves with continuous flowing highlights.
  ctx.save();ctx.translate(0,4*Math.sin(t*.55));
  ctx.beginPath();ctx.moveTo(-15,-112);ctx.bezierCurveTo(16,-81,42,-61,33,-25);ctx.bezierCurveTo(52,-37,52,-54,48,-58);ctx.bezierCurveTo(83,-17,89,19,68,53);ctx.bezierCurveTo(42,94,-33,98,-65,58);ctx.bezierCurveTo(-97,17,-64,-12,-49,-45);ctx.bezierCurveTo(-54,-15,-42,-1,-31,-12);ctx.bezierCurveTo(-11,-30,-4,-77,-15,-112);ctx.closePath();
  let g=ctx.createLinearGradient(-63,-95,67,83);g.addColorStop(0,rgba(l,.44));g.addColorStop(.32,rgba(c,.05));g.addColorStop(.74,rgba(c,.35));g.addColorStop(1,rgba(l,.24));ctx.fillStyle=g;ctx.fill();ctx.strokeStyle=rgba(l,.84);ctx.lineWidth=1.45;ctx.stroke();
  ctx.save();ctx.clip();volumetricFlame(ctx,0,0,1.04,d,t);for(let j=0;j<29;j++){let a=(j*2.399),u=((j/29+t*.09)%1);let yy=82-196*u,xx=47*Math.sin(a+t*.52)*Math.sin(Math.PI*u);circle(ctx,xx,yy,.9+j%4*.44,l,.22+.42*Math.sin(Math.PI*u))}ctx.restore();
  ctx.beginPath();ctx.moveTo(2,-10);ctx.bezierCurveTo(11,11,32,23,27,45);ctx.bezierCurveTo(20,76,-19,75,-27,47);ctx.bezierCurveTo(-33,21,-7,10,2,-10);ctx.closePath();ctx.fillStyle=rgba(d.bg,.65);ctx.fill();ctx.strokeStyle=rgba(l,.62);ctx.lineWidth=1.1;ctx.stroke();ctx.restore();
  let a=t*.58;dotTrail(ctx,v=>orbit(v,96,27,0).map((n,i)=>n+(i?88:0)),a,c,l);
  for(let i=0;i<9;i++){let a=i*2.37+t*.03,r=82+i%3*14;circle(ctx,r*Math.cos(a),r*Math.sin(a),1.0+i%3*.46,l,.34+.33*Math.sin(t*.65+i)**2)}
 },
 molecularhalo(ctx,t,d){
  const c=d.accent,l=d.accent2;halo(ctx,0,0,136,c,.12);
  let vertices=[[0,0,0],[86,0,0],[-86,0,0],[0,-88,0],[0,88,0],[0,0,-86],[0,0,86],[52,-49,51],[-50,49,-52]];
  let edges=[];for(let j=1;j<7;j++)edges.push([0,j]);edges.push([1,3],[3,2],[2,4],[4,1],[1,6],[6,2],[3,5],[5,4],[3,7],[7,1],[2,8],[8,4]);
  let pos=vertices.map(v=>project3(v,t*.31,.43));
  ellipse(ctx,0,0,127,46,-.42,c,.25,1.1);ellipse(ctx,0,0,127,46,.62,c,.25,1.1);
  for(let [i,[a,b]] of edges.entries()){let p=pos[a],q=pos[b];trace(ctx,[p.slice(0,2),q.slice(0,2)],c,5,.12);trace(ctx,[p.slice(0,2),q.slice(0,2)],l,1.15,.62);let v=(t*.24+i*.11)%1;circle(ctx,mix(p[0],q[0],v),mix(p[1],q[1],v),2.3,l,.83)}
  let nodes=pos.map((p,i)=>({p,i})).sort((a,b)=>a.p[2]-b.p[2]);for(let {p,i} of nodes){let r=(i===0?23:11+(i%3)*2)*370/(370-p[2]);halo(ctx,p[0],p[1],r*1.7,c,.14);sphereShade(ctx,p[0],p[1],r,d,.78+.18*(p[2]+100)/200)}
  dotTrail(ctx,a=>orbit(a,127,46,-.42),t*.7,c,l);dotTrail(ctx,a=>orbit(a,127,46,.62),-t*.51,c,l);
 },
 crystalvault(ctx,t,d){
  const c=d.accent,l=d.accent2;halo(ctx,0,0,132,c,.135);
  ellipse(ctx,0,104,78,19,0,c,.29,1);ellipse(ctx,0,104,108,24,0,c,.19,1);
  let p=crystal(ctx,d,t,.95,0,-3);for(let j=0;j<3;j++){let a=t*.46+j*TAU/3;let pos=orbit(a,122,52,-.47);circle(ctx,...pos,3.1,l,.82);halo(ctx,...pos,17,c,.25)}
  for(let j=0;j<4;j++){let a=(Math.floor(t*.35)+j*3)%p.length,q=p[a];let alpha=.28+.58*Math.sin(t*.6+j)**2;trace(ctx,[[q[0]-7,q[1]],[q[0]+7,q[1]]],l,1,alpha);trace(ctx,[[q[0],q[1]-7],[q[0],q[1]+7]],l,1,alpha)}
  dotTrail(ctx,a=>orbit(a,104,24,0).map((n,i)=>n+(i?104:0)),t*.6,c,l);
 },
 liquidlens(ctx,t,d){
  const c=d.accent,l=d.accent2;let r=95;halo(ctx,0,0,132,c,.12);sphereShade(ctx,0,0,r,d,.83);
  ctx.save();ctx.beginPath();ctx.arc(0,0,r-2,0,TAU);ctx.clip();
  for(let j=0;j<10;j++){let p=[];for(let i=0;i<=100;i++){let u=i/100,x=-112+224*u;let y=-63+j*14+15*Math.sin(u*TAU*1.55+t*.85+j*.48)+7*Math.sin(u*TAU*.71-t*.36);p.push([x,y])}
   ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.lineTo(112,110);ctx.lineTo(-112,110);ctx.closePath();let g=ctx.createLinearGradient(0,-50,0,110);g.addColorStop(0,rgba(l,.045));g.addColorStop(1,rgba(c,.08+j*.006));ctx.fillStyle=g;ctx.fill();trace(ctx,p,j%3===0?l:c,j%3===0?1.6:.87,j%3===0?.74:.44)}
  for(let j=0;j<23;j++){let x=77*Math.sin(j*2.399+t*.21),y=71*Math.cos(j*1.61-t*.25);let q=.9+j%4*.6;circle(ctx,x,y,q,l,.26+.35*Math.sin(t*.7+j)**2)}
  ctx.restore();ellipse(ctx,0,0,r,r,0,l,.83,1.5);ellipse(ctx,0,0,r+5,r+5,0,c,.24,1);ellipse(ctx,0,0,124,39,-.36,c,.24,.9);dotTrail(ctx,a=>orbit(a,124,39,-.36),t*.61,c,l);
  ctx.beginPath();ctx.arc(0,0,r-9,-2.94,-1.86);ctx.strokeStyle=rgba(l,.86);ctx.lineWidth=2.7;ctx.stroke();
 },
 goldenampoule(ctx,t,d){
  const c=d.accent,l=d.accent2;halo(ctx,0,-7,134,c,.12);ctx.save();ctx.translate(0,Math.sin(t*.63)*4);ctx.rotate(.22+.08*Math.sin(t*.26));
  function bottle(){ctx.beginPath();ctx.moveTo(-17,-104);ctx.lineTo(17,-104);ctx.lineTo(17,-77);ctx.bezierCurveTo(17,-62,28,-55,44,-41);ctx.quadraticCurveTo(53,-32,53,-18);ctx.lineTo(53,75);ctx.quadraticCurveTo(53,95,36,97);ctx.lineTo(-36,97);ctx.quadraticCurveTo(-53,95,-53,75);ctx.lineTo(-53,-18);ctx.quadraticCurveTo(-53,-32,-44,-41);ctx.bezierCurveTo(-28,-55,-17,-62,-17,-77);ctx.closePath()}
  bottle();let g=ctx.createLinearGradient(-53,-60,53,70);g.addColorStop(0,rgba(l,.42));g.addColorStop(.27,rgba(c,.08));g.addColorStop(.63,rgba(l,.12));g.addColorStop(1,rgba(c,.33));ctx.fillStyle=g;ctx.fill();ctx.strokeStyle=rgba(l,.86);ctx.lineWidth=1.9;ctx.stroke();
  ctx.save();bottle();ctx.clip();let p=[];for(let j=0;j<=65;j++){let x=-59+j*118/65;p.push([x,-5+6*Math.sin(j*.14+t*.85)+3*Math.sin(j*.26-t*.42)])}ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.lineTo(59,100);ctx.lineTo(-59,100);ctx.closePath();let liquid=ctx.createLinearGradient(0,-8,0,97);liquid.addColorStop(0,rgba(l,.65));liquid.addColorStop(.43,rgba(c,.32));liquid.addColorStop(1,rgba(c,.68));ctx.fillStyle=liquid;ctx.fill();trace(ctx,p,l,1.8,.86);
  for(let j=0;j<17;j++){let u=(j/17+t*.10)%1;let x=33*Math.sin(j*2.4+t*.36),y=88-u*88;ellipse(ctx,x,y,1.9+j%4*.55,1.9+j%4*.55,0,l,.55,1)}
  ctx.restore();rect(ctx,-19,-108,38,25,d,.30,true,3);for(let i=0;i<4;i++)trace(ctx,[[-19,-104+i*6],[19,-104+i*6]],l,1.25,.75);ctx.beginPath();ctx.moveTo(-40,-26);ctx.lineTo(-40,71);ctx.quadraticCurveTo(-40,81,-31,84);ctx.strokeStyle=rgba(l,.75);ctx.lineWidth=2;ctx.stroke();ctx.restore();
  ellipse(ctx,0,112,65,14,0,c,.29,1);ellipse(ctx,0,112,92,20,0,c,.17,1);
  dotTrail(ctx,a=>orbit(a,112,41,-.37),t*.56,c,l);
 },
 pressurehalo(ctx,t,d){
  const c=d.accent,l=d.accent2;halo(ctx,0,0,137,c,.14);
  for(let j=0;j<3;j++){let r=110-j*8;ellipse(ctx,0,0,r,r,0,c,j===0?.51:.23,j===0?1.7:1)}
  for(let j=0;j<60;j++){let a=j*TAU/60;let r=j%5===0?89:94;trace(ctx,[[r*Math.cos(a),r*Math.sin(a)],[101*Math.cos(a),101*Math.sin(a)]],l,j%5===0?1.7:.65,j%5===0?.8:.32)}
  for(let j=0;j<5;j++){let a=t*.25+j*TAU/5,span=.42+.16*Math.sin(t*.6+j);arcLine(ctx,0,0,116,a,a+span,c,6,.12);arcLine(ctx,0,0,116,a,a+span,l,2.0,.84)}
  ellipse(ctx,0,0,76,76,0,c,.34,1.3);ellipse(ctx,0,0,66,66,0,l,.17,.9);glassDrop(ctx,0,6,52,d,t);
  for(let j=0;j<3;j++){let a=-t*.45+j*TAU/3;circle(ctx,76*Math.cos(a),76*Math.sin(a),2.8,l,.9);halo(ctx,76*Math.cos(a),76*Math.sin(a),12,c,.18)}
 },
 containment(ctx,t,d){
  const c=d.accent,l=d.accent2;halo(ctx,0,0,133,c,.12);
  let rings=[{r:124,k:.42,a:t*.22-.48},{r:109,k:.65,a:-t*.17+1.05},{r:89,k:.34,a:t*.26+.7}];
  for(let rr of rings)tiltedRing(ctx,rr.r,rr.k,rr.a,d,.75,1);
  glassDrop(ctx,0,6,80,d,t);
  for(let rr of rings){tiltedRing(ctx,rr.r,rr.k,rr.a,d,1,-1);dotTrail(ctx,a=>orbit(a,rr.r,rr.r*rr.k,rr.a),t*.68+rr.r*.09,c,l)}
  ellipse(ctx,0,0,130,130,0,c,.11,.8);for(let j=0;j<12;j++){let a=j*TAU/12-t*.1;trace(ctx,[[128*Math.cos(a),128*Math.sin(a)],[132*Math.cos(a),132*Math.sin(a)]],l,.8,.38)}
 },
 hazardprism(ctx,t,d){
  const c=d.accent,l=d.accent2;halo(ctx,0,0,135,c,.14);
  const params=[[-1,0],[0,-1],[1,0],[0,1]],front=params.map(([x,y])=>[x*87,y*87,13]),back=params.map(([x,y])=>[x*87,y*87,-13]),turn=.38*Math.sin(t*.63),tilt=.17*Math.cos(t*.42);
  let p=[...front,...back].map(v=>project3(v,turn,tilt));
  polyGrad(ctx,p.slice(4),d,.30,.16,1.2);for(let i=0;i<4;i++){let k=(i+1)%4;polyGrad(ctx,[p[i],p[k],p[k+4],p[i+4]],d,.45,.21,1.2)}
  polyGrad(ctx,p.slice(0,4),d,.58,.13,1.6);
  let inner=params.map(([x,y])=>project3([x*72,y*72,14],turn,tilt));polyGrad(ctx,inner,d,.15,.18,2);
  ctx.save();ctx.beginPath();inner.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.clip();
  ctx.translate(2,-2);ctx.scale(Math.abs(Math.cos(turn)),1);flame(ctx,0,0,1.27,d,t);
  let q=(t*.14)%1,xx=-112+224*q;let g=ctx.createLinearGradient(xx-24,-80,xx+24,80);g.addColorStop(0,rgba(l,0));g.addColorStop(.5,rgba(l,.23));g.addColorStop(1,rgba(l,0));ctx.fillStyle=g;ctx.fillRect(xx-34,-100,68,200);ctx.restore();
  for(let j=0;j<3;j++){let s=102+j*12;trace(ctx,params.map(([x,y])=>[x*s,y*s]),c,.8,.22-j*.045,true)}
  let orbitPts=params.map(([x,y])=>[x*121,y*121]);orbitPts.push(orbitPts[0]);wfPath(ctx,orbitPts,d,t,.12,1);
 },
 goldencell(ctx,t,d){
  const c=d.accent,l=d.accent2;halo(ctx,0,0,130,c,.13);let turn=t*.29;
  const unit=[[-22,-22,-22],[22,-22,-22],[22,22,-22],[-22,22,-22],[-22,-22,22],[22,-22,22],[22,22,22],[-22,22,22]],faces=[[0,1,2,3],[4,5,6,7],[0,4,5,1],[3,2,6,7],[1,5,6,2],[0,3,7,4]];
  let cells=[];for(let i=0;i<8;i++){let x=i%2?38:-38,y=i&2?36:-36,z=i&4?38:-38;let q=.8+.2*Math.sin(t*.68+i*.77);let v=[x*q,y*q,z*q];let center=project3(v,turn,.42);cells.push({v,center,i})}
  cells.sort((a,b)=>a.center[2]-b.center[2]);for(let {v,i} of cells){const vertices=unit.map(([x,y,z])=>[x+v[0],y+v[1],z+v[2]]);let p=convexRender(ctx,vertices,faces,d,turn,.42,1.02);let q=p[i%8];circle(ctx,q[0],q[1],2.1,l,.55+.35*Math.sin(t+i)**2)}
  for(let j=0;j<3;j++){let a=t*.45+j*TAU/3;let p=orbit(a,121,39,-.41);circle(ctx,...p,2.8,l,.9);halo(ctx,...p,14,c,.19)}
  ellipse(ctx,0,0,121,39,-.41,c,.25,1);ellipse(ctx,0,0,128,49,.55,c,.17,1);
 },
 matterorbit(ctx,t,d){
  const c=d.accent,l=d.accent2;halo(ctx,0,0,135,c,.11);let a=t*.31;
  ellipse(ctx,0,0,94,77,0,c,.40,1.3);ellipse(ctx,0,0,105,87,0,c,.20,.8);
  // Three complementary abstract states, not any formal legal classification.
  let p=[0,1,2].map(i=>orbit(a+i*TAU/3,94,77,0));
  for(let i=0;i<3;i++){let [x,y]=p[i];trace(ctx,[[0,0],[x*.71,y*.71],[x,y]],c,1,.39);halo(ctx,x,y,47,c,.10);circle(ctx,x,y,34,d.end,.86);ellipse(ctx,x,y,34,34,0,c,.72,1.5);
   if(i===0)crystal(ctx,d,t*.9,.26,x,y);
   if(i===1)glassDrop(ctx,x,y+3,30,d,t);
   if(i===2){for(let j=0;j<15;j++){let u=j*2.399+t*.5,rr=7+j%4*5;let px=x+rr*Math.cos(u),py=y+rr*Math.sin(u);sphereShade(ctx,px,py,2+j%3*.9,d,.75)}}
  }
  ellipse(ctx,0,0,29,29,0,l,.72,1.2);for(let j=0;j<3;j++)ellipse(ctx,0,0,24,10,t*.29+j*TAU/3,c,.48,1.05);circle(ctx,0,0,6,l,.87);dotTrail(ctx,v=>orbit(v,105,87,0),t*.49,c,l);
 }

};
function motionFrame(ctx,w,h,t,d){
 ctx.clearRect(0,0,w,h);ctx.save();ctx.translate(w/2,h/2);let s=Math.min(w/310,h/270);ctx.scale(s,s);ctx.lineCap='round';ctx.lineJoin='round';
 // Ambient particles remain distinct from the main motif, never blink abruptly.
 for(let i=0;i<26;i++){let a=i*2.399+t*.025*(i%2?1:-1);let r=95+(i*23%53);circle(ctx,Math.cos(a)*r,Math.sin(a)*r*.8,.7+(i%4)*.22,d.accent,.15+.18*(.5+.5*Math.sin(t*.8+i)))}
 painters[d.mode](ctx,t,d);ctx.restore();
}
if(typeof module!=='undefined')module.exports={MOTION_DESIGNS,TANKFIELD_BASE,LIGHT_ART,appearanceFor,motionFrame,painters};

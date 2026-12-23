/* Original m01 Tankfield, unchanged drawing and frame timing. Concept illustration, not a technical plan. */
const TANKFIELD_BASE={id:'d01',name:'Tankfield',ko:'탱크필드',motion:'옥외탱크저장소 · 탱크 표면의 느린 스캔',desc:'블랙·샴페인 골드 / 상단 업무 바, 큰 그래픽과 2×2 현황',layout:'topbar',layoutLabel:'상단 업무 바',pick:1,bg:'#101113',end:'#26221c',ink:'#faf2df',accent:'#e8c789',accent2:'#fff2c9',mode:'tankfield',areas:['hero status','actions records','notice notice'],cols:[1.55,1]};
const MOTION_DESIGNS=[{...TANKFIELD_BASE,id:"m01"}];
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
function floor(ctx,d){let p=[[-142,48],[-16,6],[142,52],[6,111]];outline(ctx,p,d.accent,d.accent,.045,1);for(let j=1;j<8;j++){let f=j/8;trace(ctx,[[mix(p[0][0],p[1][0],f),mix(p[0][1],p[1][1],f)],[mix(p[3][0],p[2][0],f),mix(p[3][1],p[2][1],f)]],d.accent,.65,.21);trace(ctx,[[mix(p[0][0],p[3][0],f),mix(p[0][1],p[3][1],f)],[mix(p[1][0],p[2][0],f),mix(p[1][1],p[2][1],f)]],d.accent,.65,.21)}}
function tank(ctx,x,y,w,h,d,t,phase=0){let r=w/2,ry=w*.17,top=y-h,c=d.accent,l=d.accent2;let g=ctx.createLinearGradient(x-r,y,x+r,y);g.addColorStop(0,rgba(c,.22));g.addColorStop(.28,rgba(c,.58));g.addColorStop(.52,rgba(l,.35));g.addColorStop(1,rgba(c,.11));ctx.beginPath();ctx.moveTo(x-r,top);ctx.lineTo(x-r,y);ctx.ellipse(x,y,r,ry,0,Math.PI,0,true);ctx.lineTo(x+r,top);ctx.closePath();ctx.fillStyle=g;ctx.fill();ctx.strokeStyle=rgba(c,.7);ctx.lineWidth=1;ctx.stroke();ctx.beginPath();ctx.ellipse(x,top,r,ry,0,0,TAU);ctx.fillStyle=rgba(d.end,.90);ctx.fill();ctx.strokeStyle=rgba(l,.83);ctx.stroke();ellipse(ctx,x,top,r*.78,ry*.78,0,c,.38);for(let k=1;k<3;k++)ellipse(ctx,x,y-h*k/3,r,ry,0,c,.19,.8);let z=.5+.5*Math.sin(t*.89+phase);ellipse(ctx,x,y-h*z,r+1.5,ry+1,0,l,.77,1.9);trace(ctx,[[x-8,top-ry],[x-8,top-ry-9],[x+5,top-ry-9]],c,1.35,.9);circle(ctx,x+5,top-ry-9,2+l.length*.08,l,.65+.24*Math.sin(t+phase))}
const painters={
 tankfield(ctx,t,d){halo(ctx,0,-10,120,d.accent,.12);floor(ctx,d);tank(ctx,-57,19,68,98,d,t,1);tank(ctx,49,16,80,104,d,t,2);tank(ctx,-78,63,77,83,d,t,3);tank(ctx,39,76,95,112,d,t,4);let a=t*.63;ellipse(ctx,0,55,139,46,0,d.accent,.3,1);dotTrail(ctx,v=>orbit(v,139,46,0).map((n,i)=>n+(i?55:0)),a,d.accent,d.accent2);},
};
function motionFrame(ctx,w,h,t,d){
 ctx.clearRect(0,0,w,h);ctx.save();ctx.translate(w/2,h/2);let s=Math.min(w/310,h/270);ctx.scale(s,s);ctx.lineCap='round';ctx.lineJoin='round';
 // Ambient particles remain distinct from the main motif, never blink abruptly.
 for(let i=0;i<26;i++){let a=i*2.399+t*.025*(i%2?1:-1);let r=95+(i*23%53);circle(ctx,Math.cos(a)*r,Math.sin(a)*r*.8,.7+(i%4)*.22,d.accent,.15+.18*(.5+.5*Math.sin(t*.8+i)))}
 painters[d.mode](ctx,t,d);ctx.restore();
}
if(typeof module!=='undefined')module.exports={MOTION_DESIGNS,TANKFIELD_BASE,LIGHT_ART,appearanceFor,motionFrame,painters};

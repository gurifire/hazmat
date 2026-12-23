const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto'),{createCanvas}=require('@napi-rs/canvas');
const old=require('./reference/previous-31-motion.js'),live=require('./design/motion.js');
function frame(api,mode,w,h,t){const canvas=createCanvas(w,h),ctx=canvas.getContext('2d');ctx.fillText=ctx.strokeText=()=>{throw Error('모션 내부 글자')};api.motionFrame(ctx,w,h,t,api.appearanceFor(api.MOTION_DESIGNS[0],mode));return crypto.createHash('sha256').update(ctx.getImageData(0,0,w,h).data).digest('hex')}
const tests=[];
for(const mode of ['dark','light'])for(const [w,h] of [[310,270],[420,307],[110,160]]){
 let hashes=[];for(let i=0;i<18;i++){let t=i*.7,a=frame(live,mode,w,h,t),b=frame(old,mode,w,h,t);assert.equal(a,b,'original frame differs');hashes.push(a)}assert.equal(new Set(hashes).size,18);tests.push({mode,size:[w,h],frames:18,pixelIdentical:true,unique:18,pass:true})
}
const r={passed:tests.length,total:tests.length,frames:tests.length*18,method:'Native Canvas exact original frame comparison (two themes, three screen sizes), no text drawing',tests};fs.writeFileSync('motion-test-results.json',JSON.stringify(r,null,2));console.log(r.passed+'/'+r.total+', '+r.frames+' frames');

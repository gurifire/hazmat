// PC용 파일 이용자 카운터: 앱 관제 오비트에 '위험물어봐 > pc'로 웹과 따로 집계한다. 웹 주소에서는 오비트 track.js가 집계한다.
// 보내는 것은 방문 수, 무작위 기기 번호, 접속 시각뿐이다. 검토 기록은 보내지 않으며, 실패해도 앱 동작에 영향이 없다.
(function(){try{
 if(location.protocol!=='file:')return;
 const K='hazmat~pc',INC={'.sv':{increment:1}},TS={'.sv':'timestamp'};
 const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
 let dev=get('orbit:dev');if(!dev){dev='d'+Math.random().toString(36).slice(2,10)+Date.now().toString(36);put('orbit:dev',dev)}
 const send=(body,done)=>{try{const x=new XMLHttpRequest();x.open('PATCH','{{TRACK_DB}}',true);x.setRequestHeader('Content-Type','application/json');x.timeout=10000;x.onload=()=>{if(x.status>=200&&x.status<300&&done)done()};x.send(JSON.stringify(body))}catch(e){}};
 const beat=()=>{if(!document.hidden)send({['live/'+K+'/'+dev]:TS})};
 const start=()=>{
  const day=new Date(Date.now()+324e5).toISOString().slice(0,10).replace(/-/g,''),b={['apps/'+K+'/v']:INC,['apps/'+K+'/last']:TS,['daily/'+day+'/'+K+'/v']:INC,['live/'+K+'/'+dev]:TS};
  if(get('orbit:u:'+K)!=='1')b['apps/'+K+'/u']=INC;
  if(get('orbit:d:'+K)!==day)b['daily/'+day+'/'+K+'/u']=INC;
  send(b,()=>{put('orbit:u:'+K,'1');put('orbit:d:'+K,day)});
  setInterval(beat,60000);document.addEventListener('visibilitychange',beat);
 };
 setTimeout(start,1500);
}catch(e){}})();

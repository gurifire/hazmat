// {{NAME}} 서비스 워커: 항상 서버의 최신 화면을 먼저 쓰고, 연결이 안 될 때만 저장본을 연다.
const CACHE='hazmat-{{VERSION}}',FILES=['./','app.webmanifest','icons/icon-180.png','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('hazmat-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 const page=e.request.mode==='navigate',key=page?'./':e.request;
 e.respondWith((async()=>{
  const c=await caches.open(CACHE),ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),8000);
  try{const r=await fetch(page?u.href:e.request,{cache:'no-cache',signal:ctl.signal});if(r.ok)c.put(key,r.clone());return r}
  catch(err){const s=await c.match(key);if(s)return s;throw err}finally{clearTimeout(t)}
 })());
});

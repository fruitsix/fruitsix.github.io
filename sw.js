// 有網路就抓最新版，沒網路才用存下來的
const C='zz6-v4',F=['./','index.html','m1.mp3','m2.mp3','m3.mp3','mqtt.min.js','manifest.webmanifest','icon-192.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.allSettled(F.map(f=>c.add(f)))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('zz6-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin||r.headers.has('range'))return;
  if(/\.(mp3|png)$|mqtt\.min\.js$/.test(u.pathname)){e.respondWith(caches.match(r).then(m=>m||fetch(r)));return}
  e.respondWith(fetch(r,{cache:'no-cache'}).then(x=>{if(x.ok){const y=x.clone();caches.open(C).then(c=>c.put(r.mode==='navigate'?'./':r,y))}return x}).catch(()=>caches.match(r.mode==='navigate'?'./':r)))});

const C='tx-v1',F=['./','index.html','style.css','app.js','config.js','logo.webp','krona-one.woff2','manifest.json','icon-180.png','icon-192.png','icon-512.png','icon-maskable-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F)))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('tx-')&&x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
let slow=0;
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 // Weak signal can hang without failing: after 3 s use the stored copy, then skip the wait for the next 10 s.
 let done=false;
 const net=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const c=r.clone();caches.open(C).then(x=>x.put(e.request,c))}return r}).finally(()=>{done=true});
 const late=new Promise(r=>setTimeout(r,Date.now()-slow<1e4?0:3000)).then(()=>caches.match(e.request)).then(hit=>{if(!hit)return net;if(!done)slow=Date.now();return hit});
 e.respondWith(Promise.race([net.catch(()=>caches.match(e.request)),late]));e.waitUntil(net.catch(()=>{}))});

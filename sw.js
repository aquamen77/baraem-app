const CACHE="baraem-v4-1";
const ASSETS=["./","index.html","lessons.json","support.json","manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png","thumb-sheen.jpg","thumb-math9.jpg","thumb-french3.jpg","audio/ar-1.mp3","audio/ar-2.mp3","audio/ar-3.mp3","audio/ar-4.mp3","audio/ar-5.mp3","audio/ar-6.mp3","audio/ar-7.mp3","audio/ar-8.mp3","audio/ar-9.mp3","audio/ar-10.mp3"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{if(e.request.method!=="GET")return;
 e.respondWith(fetch(e.request).then(r=>{const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));return r}).catch(()=>caches.match(e.request)))});

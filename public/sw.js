const CACHE='qtts-shell-v3';
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(['/','/brand/qtts-logo.png','/brand/icon-192.png','/brand/icon-512.png','/yiguirro-modular.svg'])));self.skipWaiting()});
self.addEventListener('activate',event=>{event.waitUntil(self.clients.claim())});
self.addEventListener('fetch',event=>{const req=event.request;if(req.method!=='GET'||new URL(req.url).pathname.startsWith('/api/'))return;event.respondWith(fetch(req).catch(()=>caches.match(req)))});

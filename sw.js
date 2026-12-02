const C='sf2-v1',F=['./','index.html','facescan.js','face-api.js','manifest.json','icon192.png','icon512.png',...['tiny_face_detector_model','face_landmark_68_model','face_recognition_model'].flatMap(n=>['models/'+n+'-weights_manifest.json','models/'+n+'.bin'])];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request))));

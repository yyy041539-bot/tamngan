// ตัวทำงานออฟไลน์: เก็บไฟล์แอปไว้ในเครื่อง เปิดได้แม้ไม่มีเน็ต
const V = 'tamngan-v2';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin === location.origin) {
    if (r.mode === 'navigate') {
      // มีเน็ต = เอาเวอร์ชันล่าสุด · ไม่มีเน็ต = ใช้ตัวที่เก็บไว้
      e.respondWith(fetch(r).then(res => {
        const cp = res.clone(); caches.open(V).then(c => c.put('./index.html', cp)); return res;
      }).catch(() => caches.match('./index.html')));
      return;
    }
    e.respondWith(caches.match(r).then(m => m || fetch(r)));
    return;
  }
  if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => {
      const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); return res;
    })));
  }
});

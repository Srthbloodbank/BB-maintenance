// เก็บตัวหน้าเว็บไว้ในเครื่อง เปิดครั้งต่อไปจะเร็ว (ข้อมูลยังดึงจาก Supabase ทุกครั้ง)
const V = 'bbm-202612241602';
const CORE = ['./', 'index.html', 'config.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(new URL(self.registration.scope).pathname) || /\/(rest|storage|auth)\/v1\//.test(u.pathname)) return; // ข้อมูล Supabase ไม่เก็บ
  const page = e.request.mode === 'navigate' || /\/(index\.html|config\.js)?$/.test(u.pathname) || u.pathname.endsWith('config.js');
  if (page) { // หน้าเว็บ: ลองโหลดใหม่ก่อน ถ้าไม่มีเน็ตใช้ตัวที่เก็บไว้
    e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
  } else { // ไลบรารีและไอคอน: ใช้ตัวที่เก็บไว้ก่อน
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(r2 => { if (r2.ok) { const c = r2.clone(); caches.open(V).then(x => x.put(e.request, c)); } return r2; })));
  }
});

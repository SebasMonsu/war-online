// Guarda o jogo no aparelho. Com internet busca sempre o mais novo; sem ela, usa a cópia guardada.
const C = 'war-online';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('message', (e) => { const l = e.data?.guarda; if (Array.isArray(l)) e.waitUntil(caches.open(C).then((c) => Promise.all(l.map((u) => c.add(u).catch(() => {}))))); });
self.addEventListener('fetch', (e) => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || u.origin !== location.origin || ['/ws', '/link', '/health', '/sw.js'].includes(u.pathname)) return;
  const k = q.mode === 'navigate' ? '/' : u.pathname, copia = () => caches.open(C).then((c) => c.match(k));
  e.respondWith((async () => {
    try {
      const r = await fetch(q); if (r.status >= 500) return (await copia()) || r; // o link caiu
      if (r.ok && r.status === 200) { const x = r.clone(); e.waitUntil(caches.open(C).then((c) => c.put(k, x)).catch(() => {})); } return r;
    } catch (err) { const r = await copia(); if (r) return r; throw err; }
  })());
});

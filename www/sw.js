// يحفظ واجهة التطبيق ليعمل دون إنترنت (نسخة الويب وiPhone)
const C = 'bayt-shell-v5';
const SHELL = ['./', './index.html', './config.js', './push-flag.js', './vendor/fb.js', './vendor/qr.js', './css/app.css', './js/core.js', './js/views.js', './js/actions.js', './js/qr.js', './js/house.js', './js/main.js', './js/shell.js', './js/ai.js', './js/works.js', './js/money.js', './js/people.js', './js/export.js', './js/native.js', './js/extras.js', './js/i18n.js', './js/boot.js', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('version.json')||u.pathname.endsWith('bundle.zip')) return;
  e.respondWith(
    fetch(e.request).then(r => { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); return r; })
      .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});

// إشعارات الأسرة (Firebase Cloud Messaging)
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) {}
  const n = d.notification || {}, data = d.data || {};
  e.waitUntil(self.registration.showNotification(n.title || data.title || 'بيتي', {
    body: n.body || data.body || '', icon: 'icons/icon-192.png', badge: 'icons/icon-192.png',
    dir: 'rtl', lang: 'ar', data: { href: data.href || 'today' }
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = './#' + ((e.notification.data && e.notification.data.href) || 'today');
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    for (const c of cs) { if ('focus' in c) { c.navigate(url); return c.focus(); } }
    return clients.openWindow(url);
  }));
});

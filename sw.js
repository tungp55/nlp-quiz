// Đổi VERSION mỗi khi cập nhật câu hỏi để điện thoại tải bản mới.
const VERSION = 'nlp-quiz-v10';
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './katex.min.js', './auto-render.min.js',
  ...['1','2','3','4','5','6.1','6.2','7.1','7.2','7.3','8'].flatMap(l => [`./data/q${l}.js`, `./data/n${l}.js`])];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  // Trang chính: ưu tiên mạng để lấy bản mới, mất mạng thì dùng cache.
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(r => { if (r.ok) { const cp = r.clone(); caches.open(VERSION).then(c => c.put('./index.html', cp)); } return r; })
      .catch(() => caches.match('./index.html')));
    return;
  }
  // Dữ liệu câu hỏi: ưu tiên mạng để luôn khớp với trang, mất mạng thì dùng cache.
  if (new URL(req.url).pathname.includes('/data/')) {
    e.respondWith(fetch(req).then(r => { if (r.ok) { const cp = r.clone(); caches.open(VERSION).then(c => c.put(req, cp)); } return r; })
      .catch(() => caches.match(req)));
    return;
  }
  // Tài nguyên khác (font, icon): ưu tiên cache.
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r.ok || r.type === 'opaque') { const cp = r.clone(); caches.open(VERSION).then(c => c.put(req, cp)); }
    return r;
  }).catch(() => hit)));
});

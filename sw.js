// Tăng VERSION mỗi khi phát hành để máy người dùng tải lại toàn bộ bản mới.
const VERSION = 'nlp-quiz-v20';
importScripts('js/lessons.js'); // LESSONS

const KATEX_FONTS = ['AMS-Regular', 'Caligraphic-Bold', 'Caligraphic-Regular', 'Fraktur-Bold', 'Fraktur-Regular',
  'Main-Bold', 'Main-BoldItalic', 'Main-Italic', 'Main-Regular', 'Math-BoldItalic', 'Math-Italic',
  'SansSerif-Bold', 'SansSerif-Italic', 'SansSerif-Regular', 'Script-Regular',
  'Size1-Regular', 'Size2-Regular', 'Size3-Regular', 'Size4-Regular', 'Typewriter-Regular'];
const CORE = ['./index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png',
  './css/app.css', './js/lessons.js', './js/app.js',
  './katex.min.css', './katex.min.js', './auto-render.min.js',
  ...KATEX_FONTS.map(f => `./fonts/KaTeX_${f}.woff2`),
  ...['Regular', 'SemiBold', 'Bold'].map(f => `./fonts/BeVietnamPro-${f}.woff2`),
  ...LESSONS.flatMap(([l]) => [`./data/q${l}.js`, `./data/n${l}.js`])];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// Ưu tiên mạng (luôn hỏi lại máy chủ), mất mạng thì dùng bản đã lưu. Chỉ lưu phản hồi ok.
async function networkFirst(url, key) {
  const c = await caches.open(VERSION);
  try {
    const r = await fetch(url, { cache: 'no-cache' });
    if (r.ok) { await c.put(key, r.clone()); return r; }
    return (await c.match(key)) || r;
  } catch (err) {
    return (await c.match(key)) || Response.error();
  }
}
// Font, icon, KaTeX: gần như không đổi nên lấy bản đã lưu trước.
async function cacheFirst(req) {
  const c = await caches.open(VERSION);
  const hit = await c.match(req);
  if (hit) return hit;
  const r = await fetch(req);
  if (r.ok) await c.put(req, r.clone());
  return r;
}
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  const root = new URL(self.registration.scope).pathname;
  if (req.mode === 'navigate') {
    // Chỉ trang chính của app mới được lưu thành index.html.
    if (url.pathname === root || url.pathname === root + 'index.html') e.respondWith(networkFirst(root, './index.html'));
  } else if (/\/(data|css|js)\//.test(url.pathname) || url.pathname.endsWith('.webmanifest')) {
    e.respondWith(networkFirst(req.url, req.url));
  } else {
    e.respondWith(cacheFirst(req));
  }
});

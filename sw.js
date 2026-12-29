/* براعم التعلّم — عامل الخدمة، الإصدار 5.0
   - ملفات التطبيق محفوظة مسبقاً فيعمل التطبيق دون إنترنت.
   - lessons.json و support.json: من الشبكة أولاً، ثم آخر نسخة محفوظة عند انقطاع الاتصال.
     تُحفظ بعنوان ثابت دون أي ?v= فلا تتكدس النسخ.
   - الخط من Google: يُحفظ مرة واحدة في مخزن مستقل.
   - يوتيوب وخادم الإحصائيات وأي نطاق آخر: لا يُخزَّن شيء منها. */
const VERSION = "baraem-v5-0";
const APP = VERSION + "-app";
const FONTS = "baraem-fonts";
const SHELL = ["./", "index.html", "manifest.webmanifest", "lessons.json", "support.json",
  "icon-180.png", "icon-192.png", "icon-512.png", "thumb-sheen.jpg", "thumb-math9.jpg", "thumb-french3.jpg",
  "audio/ar-1.mp3", "audio/ar-2.mp3", "audio/ar-3.mp3", "audio/ar-4.mp3", "audio/ar-5.mp3",
  "audio/ar-6.mp3", "audio/ar-7.mp3", "audio/ar-8.mp3", "audio/ar-9.mp3", "audio/ar-10.mp3"];
const DATA = ["lessons.json", "support.json"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(APP)
    .then(c => c.addAll(SHELL.map(u => new Request(u, {cache: "reload"}))))
    .then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== APP && k !== FONTS).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

/* مفتاح ثابت: العنوان دون ما بعد علامة ? */
const keyOf = url => new Request(url.origin + url.pathname);

async function networkFirst(req, key) {
  const cache = await caches.open(APP);
  try {
    const res = await fetch(req);
    if (res && res.status === 200) cache.put(key, res.clone()).catch(() => {});
    return res;
  } catch (err) {
    const hit = await cache.match(key);
    if (hit) return hit;
    throw err;
  }
}

async function cacheFirst(req, key, name) {
  const cache = await caches.open(name);
  const hit = await cache.match(key);
  if (hit) return hit;
  const res = await fetch(req);
  if (res && (res.status === 200 || res.type === "opaque")) cache.put(key, res.clone()).catch(() => {});
  return res;
}

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    e.respondWith(cacheFirst(req, req, FONTS));
    return;
  }
  if (url.origin !== self.location.origin) return; /* يوتيوب والإحصائيات: مباشرة من الشبكة */

  const scope = new URL(self.registration.scope);
  const rel = url.pathname.startsWith(scope.pathname) ? url.pathname.slice(scope.pathname.length) : url.pathname;

  if (req.mode === "navigate") {
    e.respondWith(networkFirst(req, new Request(scope.href)).catch(() => caches.match("index.html")));
    return;
  }
  /* الأصوات من الشبكة أولاً: آيفون يطلبها بأجزاء (Range) ولا تُخزَّن الأجزاء */
  if (DATA.includes(rel) || rel === "index.html" || rel.startsWith("audio/")) {
    e.respondWith(networkFirst(req, keyOf(url)));
    return;
  }
  e.respondWith(cacheFirst(req, keyOf(url), APP));
});

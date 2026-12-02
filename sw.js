// オフラインでも使えるようにファイルをキャッシュする
const CACHE = "toeic-vocab-v10";
const FILES = ["./", "index.html", "style.css", "app.js", "words.js", "words2.js", "words3.js", "words4.js", "words5.js", "words6.js", "words7.js", "words8.js", "words9.js", "words10.js", "words11.js", "words12.js", "words13.js", "tsl.js", "examples_ja.js", "manifest.json", "icon-180.png", "icon-192.png"];

self.addEventListener("install", (e) => {
  // ブラウザの一時保存を使わず、必ずサーバーから最新を取得する
  e.waitUntil(caches.open(CACHE)
    .then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" }))))
    .then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// ネットワーク優先（更新をすぐ反映）、つながらない時はキャッシュ
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request.url, { cache: "no-cache" })
      .then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); return res; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});

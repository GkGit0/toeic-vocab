// Service Worker: オフライン対応キャッシュ（ネットワーク優先）
const CACHE = "toeic-vocab-v40";
const FILES = [
  "./",
  "./index.html",
  "./manifest.json",
  "./css/style.css",
  "./js/app.js",
  "./js/store.js",
  "./js/speech.js",
  "./js/cloze.js",
  "./js/quiz.js",
  "./js/vocab-list.js",
  "./js/grammar.js",
  "./js/gate.js",
  "./js/notes-data.js",
  "./js/reading.js",
  "./js/reading-p6.js",
  "./js/reading-p7.js",
  "./data/vocab.json",
  "./data/grammar.json",
  "./icon-180.png",
  "./icon-192.png",
  "./icon-512.png",
];

// 中身のある正常な応答かどうか（配信側の不具合で 200 なのに空のファイルが届くことがある）
async function hasBody(res) {
  if (!res || !res.ok) return false;
  const buf = await res.clone().arrayBuffer();
  return buf.byteLength > 0;
}

// インストール時：1つでも空・失敗があれば新しい版を入れず、今の版のキャッシュを使い続ける
self.addEventListener("install", (e) => {
  e.waitUntil(
    (async () => {
      const got = await Promise.all(
        FILES.map(async (f) => {
          const req = new Request(f, { cache: "reload" });
          const res = await fetch(req);
          if (!(await hasBody(res))) throw new Error(`empty or failed: ${f}`);
          return [req, res];
        }),
      );
      const cache = await caches.open(CACHE);
      await Promise.all(got.map(([req, res]) => cache.put(req, res)));
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// 取得時：ネットワーク優先。空の応答はキャッシュに保存せず、保存済みの版があればそちらを返す
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    (async () => {
      const cached = () => caches.match(e.request, { ignoreSearch: true });
      let res;
      try {
        res = await fetch(e.request);
      } catch (err) {
        const c = await cached();
        if (c) return c;
        throw err;
      }
      if (await hasBody(res)) {
        const copy = res.clone();
        e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, copy)));
        return res;
      }
      if (res.ok) {
        const c = await cached();
        if (c) return c;
      }
      return res;
    })(),
  );
});

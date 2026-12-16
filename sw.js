// 버전을 올리면 폰에 "새 버전이 나왔어요" 알림이 뜹니다. index.html의 APP_VERSION과 같이 올리세요.
const VERSION = "1.2.0";
const CACHE = "tonight-english-" + VERSION;
const SHELL = ["./", "index.html", "manifest.webmanifest", "curriculum/curriculum.json", "icons/icon-192.png", "icons/icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)));
});
self.addEventListener("message", e => { if (e.data === "skip") self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// 온라인이면 항상 최신 파일, 오프라인이면 저장된 파일
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok || r.type === "opaque") { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});

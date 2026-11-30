/* Offline support for the home-screen app on GitHub Pages (26 Nov). Registered only on github.io and workers.dev (see index.html), never
   inside the Claude artifact. The app shell and both modules are cached on install; afterwards every request is
   answered from the cache at once and refreshed in the background, so a new deploy shows up on the next launch. */
const CACHE = "wb-v8-repository-swap";
const SHELL = ["./", "index.html", "app.js", "frac.js", "app.css", "ui.css", "cards.css", "anim.css", "tip.css", "motion.css", "ma.css",
  "anim.js", "motion.js", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "modules/index.json",
  ...["ma140", "ma138"].flatMap(m => ["module", "lessons", "drills", "cards", "exams"].map(f => "modules/" + m + "/" + f + ".json"))];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET") return;
  const u = new URL(r.url);
  if (u.origin !== location.origin && !/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(r, { ignoreSearch: true }) || (r.mode === "navigate" ? await c.match("index.html") : null);
    const net = fetch(r).then(res => { if (res && (res.ok || res.type === "opaque")) c.put(r, res.clone()); return res; }).catch(() => null);
    if (r.mode === "navigate") return (await net) || hit || new Response("Offline", { status: 503 });
    if (hit) { e.waitUntil(net); return hit; }
    return (await net) || new Response("Offline", { status: 503 });
  }));
});

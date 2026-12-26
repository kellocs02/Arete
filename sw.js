const CACHE = "arete-v5";
const IMG_CACHE = "arete-img"; // separata: immagini di ARETE (statue/, esercizi/) messe dall'utente
const FILES = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "style.css", "arete.css", "arete-swap.css", "core.js", "arete-data.js", "arete-db.js", "arete.js", "arete-workout.js", "arete-routines.js", "arete-diary.js", "arete-progress.js", "arete-library.js", "arete-swap.js", "arete-import.js", "arete-gloria.js", "arete-history.js", "main.js"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((file) => new Request(file, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("arete-") && k !== CACHE && k !== IMG_CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin === location.origin && (url.pathname.includes("/statue/") || url.pathname.includes("/esercizi/") || url.pathname.includes("/storia/"))) {
    // immagini facoltative: crediti sempre dalla rete (se c'è), foto prima dalla copia salvata
    const fresh = url.pathname.endsWith(".json");
    e.respondWith(caches.open(IMG_CACHE).then(async (c) => {
      const hit = await c.match(e.request);
      if (hit && !fresh) return hit;
      try {
        const res = await fetch(e.request);
        if (res.ok) c.put(e.request, res.clone()); // se manca (404) non si salva: la schermata passa all'estensione successiva
        return res;
      } catch (err) { if (hit) return hit; throw err; }
    }));
    return;
  }
  e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request)));
});
// Tilift : fonctionnement hors connexion.
// Pages et code : réseau d'abord (toujours la dernière version), copie locale si le réseau ne répond pas.
// Photos d'exercices et polices : copie locale d'abord (elles ne changent pas).
const CACHE = "tilift-v1";
const SHELL = ["./", "manifest.webmanifest", "css/style.css", "js/app.js", "js/vendor/firebase.js", "img/icon-192.png"];
const WAIT = 3500; // au-delà, on sert la copie locale (salle de sport sans réseau)

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith("tilift-") && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

async function put(req, res) {
  if (res && res.ok && res.type === "basic") {
    const c = await caches.open(CACHE);
    await c.put(req, res.clone());
  }
  return res;
}

async function cacheFirst(req) {
  const hit = await caches.match(req);
  if (hit) return hit;
  return put(req, await fetch(req));
}

async function networkFirst(req, fallbackUrl) {
  const net = fetch(req).then(res => put(req, res));
  net.catch(() => {});
  const timer = new Promise(resolve => setTimeout(resolve, WAIT, null));
  try {
    const fast = await Promise.race([net, timer]);
    if (fast && fast.ok) return fast;
  } catch (e) { /* hors ligne */ }
  const hit = (await caches.match(req, { ignoreSearch: req.mode === "navigate" })) || (fallbackUrl && (await caches.match(fallbackUrl)));
  if (hit) return hit;
  return net; // rien en local : on attend le réseau
}

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // Firebase et liens externes : jamais interceptés
  if (req.mode === "navigate") { e.respondWith(networkFirst(req, "./")); return; }
  if (/\/(img\/ex|fonts)\//.test(url.pathname)) { e.respondWith(cacheFirst(req)); return; }
  e.respondWith(networkFirst(req));
});

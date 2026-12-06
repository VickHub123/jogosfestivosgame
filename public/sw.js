// Cache-first do "casco" do app: visitas repetidas não gastam banda da Vercel.
// Para forçar atualização dos arquivos, mude a versão abaixo.
const CACHE = "shell-v4";
const SHELL = ["/", "/config.js", "/manifest.json",
  "/icons/icon-192.png", "/icons/icon-512.png", "/icons/maskable-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  // Qualquer subpágina (/algo) usa o mesmo index.html em cache.
  if (req.mode === "navigate") {
    // Usa "/" (resposta sem redirecionamento): o navegador rejeita respostas redirecionadas em navegações.
    e.respondWith(
      caches.match("/").then(hit => (hit && !hit.redirected) ? hit : fetch(req))
    );
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req)));
});

// Ícones: cache-first (nunca mudam). Página, config e manifest: rede primeiro
// (são arquivos de ~1 KB e revalidam com 304), com cache só como fallback offline.
// Assim, trocar SITE_URL na Vercel e fazer redeploy vale na próxima abertura.
const CACHE = "shell-__BUILD__"; // o build.js troca o marcador pelo id do deploy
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
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;

  if (url.pathname.startsWith("/icons/")) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req)));
    return;
  }

  const isPage = req.mode === "navigate";
  e.respondWith(
    fetch(req)
      .then(res => {
        if (res.ok && !res.redirected) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(isPage ? "/" : req, copy));
        }
        return res;
      })
      .catch(() => caches.match(isPage ? "/" : req))
  );
});

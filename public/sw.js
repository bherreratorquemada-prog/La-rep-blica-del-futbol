/* Service worker mínimo y seguro de La República del Fútbol.
 *
 * Solo cachea recursos estáticos propios (JS/CSS de /_next/static, iconos,
 * favicon y la página offline) para que la app instalada abra sin conexión.
 * NUNCA cachea /api, páginas HTML con datos, ni nada de usuario: las
 * navegaciones van siempre a la red y, si no hay conexión, se muestra
 * /offline.html. No es una herramienta de seguimiento: no recoge datos.
 */
const CACHE = "lrf-estaticos-v1";
const OFFLINE_URL = "/offline.html";
const PRECACHE = [OFFLINE_URL, "/favicon.svg", "/icon-192", "/icon-512", "/apple-icon"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  // Solo mismo origen; API y datos siempre a la red, sin caché.
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;

  // Navegaciones: red primero; sin conexión, página offline.
  if (request.mode === "navigate") {
    event.respondWith(fetch(request).catch(() => caches.match(OFFLINE_URL)));
    return;
  }

  // Estáticos propios con hash o iconos: caché primero, red de reserva.
  const esEstatico =
    url.pathname.startsWith("/_next/static/") ||
    url.pathname === "/favicon.svg" ||
    url.pathname === "/icon-192" ||
    url.pathname === "/icon-512" ||
    url.pathname === "/apple-icon" ||
    url.pathname === "/icon" ||
    url.pathname === OFFLINE_URL;
  if (!esEstatico) return;
  event.respondWith(
    caches.match(request).then(
      (cached) =>
        cached ||
        fetch(request).then((response) => {
          if (response.ok) {
            const copia = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copia));
          }
          return response;
        })
    )
  );
});

// Import your chosen proxy Service Worker bundle from jsDelivr
importScripts("https://cdn.jsdelivr.net/npm/@mercuryworkshop/scramjet@1.1.0/dist/scramjet.all.js");

const { ScramjetServiceWorker } = $scramjetLoadWorker();
const scramjet = new ScramjetServiceWorker();

const APP_ROUTE = new URL("app", self.registration.scope).pathname;
const APP_HTML_URL = new URL("app.html", self.registration.scope).href;

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  // 1. Serve app.html as real HTML when navigating to /app
  if (event.request.mode === "navigate" && url.pathname === APP_ROUTE) {
    event.respondWith((async () => {
      const res = await fetch(APP_HTML_URL, { cache: "no-store" });
      return new Response(await res.text(), {
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store"
        }
      });
    })());
    return;
  }

  // 2. Route proxied web requests through Scramjet
  event.respondWith((async () => {
    await scramjet.loadConfig();
    if (scramjet.route(event)) {
      return scramjet.fetch(event);
    }
    return fetch(event.request);
  })());
});

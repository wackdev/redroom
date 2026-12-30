/**
 * WHYNOTUPSC — OFFLINE-FIRST SERVICE WORKER (PWA v6)
 * Strategy:
 * 1. Network-first with offline fallback for HTML navigation
 * 2. Cache-first for immutable hashed bundles & static datasets
 * 3. Selective Stale-While-Revalidate for public GET /api/pyq?subject=... (library/airplane mode)
 * 4. Network-only for all other /api/*, /admin, /login routes
 * 5. Explicit CACHE_SUBJECT_PYQS message handler for 1-click subject offline download
 * 6. Periodic background sync & push notifications (zero broken /favicon.ico refs)
 */

const CACHE_NAME = "whynotupsc-pwa-v7";
const PYQ_DATA_CACHE = "whynotupsc-pyq-offline-v1";

const CORE_ASSETS = [
  "/",
  "/dashboard",
  "/syllabus",
  "/reference",
  "/optional",
  "/pyqs",
  "/mains-pyqs",
  "/csat",
  "/ethics",
  "/essay",
  "/knowledge",
  "/revision",
  "/notes",
  "/tests",
  "/current-affairs",
  "/manifest.json",
  "/icon-192.png",
  "/icon-512.png",
];

// 1. Install Event: Pre-cache core study routes (resilient per-item)
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await Promise.allSettled(
        CORE_ASSETS.map((url) =>
          cache.add(url).catch((err) => {
            console.warn("[SW] Skipped pre-cache asset:", url, err);
          })
        )
      );
    })
  );
  self.skipWaiting();
});

// 2. Activate Event: Clean up stale caches while preserving offline PYQ cache
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME && key !== PYQ_DATA_CACHE)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// 3. Explicit client messages (e.g., save active subject PYQs for offline study)
self.addEventListener("message", (event) => {
  const data = event.data;
  if (!data || typeof data !== "object") return;

  if (data.type === "CACHE_SUBJECT_PYQS" && typeof data.subject === "string" && data.subject.trim()) {
    const subjectUrl = `/api/pyq?subject=${encodeURIComponent(data.subject.trim())}`;
    event.waitUntil(
      (async () => {
        try {
          const res = await fetch(subjectUrl);
          if (res.ok) {
            const cache = await caches.open(PYQ_DATA_CACHE);
            await cache.put(subjectUrl, res.clone());
            if (event.source && "postMessage" in event.source) {
              event.source.postMessage({
                type: "SUBJECT_PYQS_CACHED",
                subject: data.subject.trim(),
                ok: true,
              });
            }
          }
        } catch {
          if (event.source && "postMessage" in event.source) {
            event.source.postMessage({
              type: "SUBJECT_PYQS_CACHED",
              subject: data.subject.trim(),
              ok: false,
            });
          }
        }
      })()
    );
  }
});

// 4. Fetch Event
self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Never cache admin, login, or auth flows
  if (
    url.pathname.startsWith("/admin") ||
    url.pathname.startsWith("/login") ||
    url.pathname.startsWith("/auth")
  ) {
    return;
  }

  // Selective offline caching for public subject-filtered PYQ bank
  if (url.pathname === "/api/pyq" && url.searchParams.has("subject") && !url.searchParams.has("random")) {
    event.respondWith(
      caches.open(PYQ_DATA_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        const networkPromise = fetch(request)
          .then((res) => {
            if (res && res.ok) {
              cache.put(request, res.clone());
            }
            return res;
          })
          .catch(() => cached);
        return cached || networkPromise;
      })
    );
    return;
  }

  // All other API routes stay network-only (Dexie outbox handles offline mutations)
  if (url.pathname.startsWith("/api/")) {
    return;
  }

  // Navigation requests (HTML pages): Network-first with offline fallback
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.ok && networkResponse.type === "basic") {
            const responseClone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, responseClone));
          }
          return networkResponse;
        })
        .catch(async () => {
          const cachedResponse = await caches.match(request);
          if (cachedResponse) return cachedResponse;
          return (await caches.match("/pyqs")) || (await caches.match("/dashboard")) || caches.match("/");
        })
    );
    return;
  }

  // Immutable hashed bundles & static datasets: Cache-first
  if (
    url.pathname.startsWith("/_next/static/") ||
    (url.pathname.startsWith("/data/") && url.pathname.endsWith(".json"))
  ) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((networkResponse) => {
          if (networkResponse && networkResponse.ok && networkResponse.type === "basic") {
            const responseClone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, responseClone));
          }
          return networkResponse;
        });
      })
    );
    return;
  }

  // Other static assets: Stale-While-Revalidate
  if (
    url.pathname.endsWith(".js") ||
    url.pathname.endsWith(".css") ||
    url.pathname.endsWith(".svg") ||
    url.pathname.endsWith(".png") ||
    url.pathname.endsWith(".woff2") ||
    url.pathname.endsWith(".json")
  ) {
    event.respondWith(
      caches.match(request).then((cached) => {
        const fetchPromise = fetch(request)
          .then((networkResponse) => {
            if (networkResponse && networkResponse.ok && networkResponse.type === "basic") {
              const responseClone = networkResponse.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, responseClone));
            }
            return networkResponse;
          })
          .catch(() => cached);
        return cached || fetchPromise;
      })
    );
  }
});

// 5. Periodic Background Sync
self.addEventListener("periodicsync", (event) => {
  if (event.tag === "morning-editorial-sync") {
    event.waitUntil(
      (async () => {
        try {
          const res = await fetch("/api/current-affairs?limit=10");
          if (res.ok) {
            const cache = await caches.open(CACHE_NAME);
            await cache.put("/api/current-affairs", res.clone());
          }
        } catch (err) {
          console.warn("[PWA Periodic Sync] Editorial sync warning:", err);
        }
      })()
    );
  } else if (event.tag === "spaced-repetition-schedule") {
    event.waitUntil(
      (async () => {
        try {
          if (self.Notification && self.Notification.permission === "granted") {
            await self.registration.showNotification("WHYNOTUPSC · Revision Due", {
              body: "You have pending SM-2 flashcards ready for today's active recall.",
              icon: "/icon-192.png",
              badge: "/icon-192.png",
              tag: "spaced-repetition-alert",
              data: { url: "/revision" },
            });
          }
        } catch (err) {
          console.warn("[PWA Periodic Sync] Spaced repetition warning:", err);
        }
      })()
    );
  }
});

// 6. One-shot Background Sync (outbox flush)
self.addEventListener("sync", (event) => {
  if (event.tag === "sync-outbox") {
    event.waitUntil(
      (async () => {
        const allClients = await self.clients.matchAll({ includeUncontrolled: true });
        for (const client of allClients) {
          client.postMessage({ type: "TRIGGER_OUTBOX_FLUSH" });
        }
      })()
    );
  }
});

// 7. Web Push Notifications
self.addEventListener("push", (event) => {
  let data = {
    title: "WHYNOTUPSC Study Alert",
    body: "Time for your scheduled UPSC study session.",
    url: "/dashboard",
  };

  try {
    if (event.data) {
      data = event.data.json();
    }
  } catch {
    if (event.data) {
      data.body = event.data.text();
    }
  }

  const options = {
    body: data.body,
    icon: "/icon-192.png",
    badge: "/icon-192.png",
    vibrate: [100, 50, 100],
    data: { url: data.url || "/dashboard" },
    actions: [
      { action: "open_app", title: "Open WHYNOTUPSC" },
      { action: "dismiss", title: "Dismiss" },
    ],
  };

  event.waitUntil(self.registration.showNotification(data.title, options));
});

// 8. Notification Click Handler
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  if (event.action === "dismiss") return;

  const targetUrl = event.notification.data?.url || "/dashboard";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.includes(targetUrl) && "focus" in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});

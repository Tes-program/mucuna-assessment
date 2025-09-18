const CACHE_NAME = "mucuna-assessment-v1.2.0"
const VERSION = "1.2.0"
const STATIC_CACHE = `${CACHE_NAME}-static`
const DYNAMIC_CACHE = `${CACHE_NAME}-dynamic`

// Essential files to precache for offline functionality
const STATIC_ASSETS = [
  "/",
  "/manifest.json",
  "/offline.html",
  // Data files
  "/data/mucuna-config.json",
  "/data/interactions.json",
  "/data/soap-template.md",
  // i18n files
  "/data/i18n/en.json",
  "/data/i18n/es.json",
  "/data/i18n/pt.json",
  "/data/i18n/sw.json",
  "/data/i18n/fr.json",
  // Locale files (actual location)
  "/locales/en.json",
  "/locales/es.json",
  "/locales/pt.json",
  "/locales/sw.json",
  "/locales/fr.json",
  // Icons and fonts
  "/icon-192.jpg",
  "/icon-512.jpg",
  "/favicon.ico",
]

// Install event - precache essential resources
self.addEventListener("install", (event) => {
  console.log("[SW] Installing service worker v" + VERSION)

  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => {
      console.log("[SW] Precaching app shell and essential assets")
      return cache.addAll(STATIC_ASSETS).catch((error) => {
        console.log("[SW] Failed to cache some assets:", error)
        // Cache what we can, don't fail installation
        return Promise.resolve()
      })
    }),
  )

  // Force immediate activation
  self.skipWaiting()
})

// Activate event - clean old caches and take control
self.addEventListener("activate", (event) => {
  console.log("[SW] Activating service worker v" + VERSION)

  event.waitUntil(
    Promise.all([
      // Clean old caches
      caches
        .keys()
        .then((cacheNames) => {
          return Promise.all(
            cacheNames.map((cacheName) => {
              if (cacheName !== STATIC_CACHE && cacheName !== DYNAMIC_CACHE) {
                console.log("[SW] Deleting old cache:", cacheName)
                return caches.delete(cacheName)
              }
            }),
          )
        }),
      // Take control of all clients immediately
      self.clients.claim(),
    ]),
  )

  // Notify clients of version update
  self.clients.matchAll().then((clients) => {
    clients.forEach((client) => {
      client.postMessage({
        type: "VERSION_UPDATE",
        version: VERSION,
        offlineReady: true,
      })
    })
  })
})

// Fetch event - cache-first strategy
self.addEventListener("fetch", (event) => {
  // Skip non-GET requests and preview URLs
  if (event.request.method !== "GET" || event.request.url.includes("vusercontent.net")) {
    return
  }

  const { request } = event
  const url = new URL(request.url)

  // Cache-first strategy for all requests
  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      if (cachedResponse) {
        console.log("[SW] Serving from cache:", request.url)
        return cachedResponse
      }

      // Not in cache, fetch from network
      return fetch(request)
        .then((networkResponse) => {
          // Cache successful responses
          if (networkResponse.status === 200) {
            const responseClone = networkResponse.clone()

            // Determine which cache to use
            const cacheToUse = STATIC_ASSETS.some((asset) => url.pathname === asset || url.pathname.startsWith(asset))
              ? STATIC_CACHE
              : DYNAMIC_CACHE

            caches.open(cacheToUse).then((cache) => {
              cache.put(request, responseClone)
            })
          }
          return networkResponse
        })
        .catch(() => {
          // Network failed, try to serve offline page for navigation requests
          if (request.mode === "navigate") {
            return caches.match("/offline.html")
          }
          throw new Error("Resource not available offline")
        })
    }),
  )
})

// Message event - handle cache management and updates
self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "CLEAR_CACHE") {
    event.waitUntil(
      Promise.all([caches.delete(STATIC_CACHE), caches.delete(DYNAMIC_CACHE)]).then(() => {
        console.log("[SW] All caches cleared")
        event.ports[0].postMessage({ type: "CACHE_CLEARED" })
      }),
    )
  }

  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting()
  }

  if (event.data && event.data.type === "GET_CACHE_STATUS") {
    caches.keys().then((cacheNames) => {
      event.ports[0].postMessage({
        type: "CACHE_STATUS",
        caches: cacheNames,
        version: VERSION,
        offlineReady: cacheNames.includes(STATIC_CACHE),
      })
    })
  }
})

// Background sync for future enhancements
self.addEventListener("sync", (event) => {
  if (event.tag === "background-sync") {
    console.log("[SW] Background sync triggered")
    // Future: sync assessment data when back online
  }
})

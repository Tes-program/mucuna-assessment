"use client"

import { useEffect, useState } from "react"

const CURRENT_VERSION = "1.2.0"
const VERSION_STORAGE_KEY = "mucuna_app_version"
const RULES_VERSION = "2024.1" // Rules version for clinical content

export function useVersionManager() {
  const [isNewVersionAvailable, setIsNewVersionAvailable] = useState(false)
  const [serviceWorker, setServiceWorker] = useState<ServiceWorkerRegistration | null>(null)
  const [isOfflineReady, setIsOfflineReady] = useState(false)
  const [lastUpdated, setLastUpdated] = useState<string>("")

  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
      console.log("[Version Manager] Service Worker not supported")
      return
    }

    const registerServiceWorker = async () => {
      try {
        const registration = await navigator.serviceWorker.register("/sw.js", {
          scope: "/",
          updateViaCache: "none", // Always check for updates
        })

        console.log("[Version Manager] Service Worker registered:", registration)
        setServiceWorker(registration)

        // Check for updates
        registration.addEventListener("updatefound", () => {
          const newWorker = registration.installing
          if (newWorker) {
            newWorker.addEventListener("statechange", () => {
              if (newWorker.state === "installed" && navigator.serviceWorker.controller) {
                console.log("[Version Manager] New version available")
                setIsNewVersionAvailable(true)
              }
            })
          }
        })

        if (registration.active) {
          setIsOfflineReady(true)
        }

        // Check version on load
        checkVersion()
      } catch (error) {
        console.log("[Version Manager] Service Worker registration failed (this is normal in preview):", error)
        // Still check version even if SW registration fails
        checkVersion()
      }
    }

    registerServiceWorker()

    // Listen for SW messages
    navigator.serviceWorker.addEventListener("message", (event) => {
      if (event.data && event.data.type === "VERSION_UPDATE") {
        setIsNewVersionAvailable(true)
        if (event.data.offlineReady) {
          setIsOfflineReady(true)
        }
      }

      if (event.data && event.data.type === "CACHE_STATUS") {
        console.log("[Version Manager] Cache status:", event.data)
        setIsOfflineReady(event.data.offlineReady || false)
      }
    })

    const lastUpdate = localStorage.getItem("app_last_updated")
    if (lastUpdate) {
      setLastUpdated(lastUpdate)
    } else {
      const now = new Date().toISOString()
      localStorage.setItem("app_last_updated", now)
      setLastUpdated(now)
    }

    return () => {
      // Cleanup listeners
    }
  }, [])

  const checkVersion = () => {
    const storedVersion = localStorage.getItem(VERSION_STORAGE_KEY)
    if (storedVersion && storedVersion !== CURRENT_VERSION) {
      console.log("[Version Manager] Version changed:", storedVersion, "->", CURRENT_VERSION)
      setIsNewVersionAvailable(true)
      // Update last updated timestamp
      const now = new Date().toISOString()
      localStorage.setItem("app_last_updated", now)
      setLastUpdated(now)
    }
    localStorage.setItem(VERSION_STORAGE_KEY, CURRENT_VERSION)
  }

  const reloadApp = async () => {
    try {
      if (serviceWorker) {
        // Clear all caches
        const cacheNames = await caches.keys()
        await Promise.all(cacheNames.map((name) => caches.delete(name)))

        // Send message to SW to clear cache
        if (navigator.serviceWorker.controller) {
          navigator.serviceWorker.controller.postMessage({ type: "CLEAR_CACHE" })
        }

        // Skip waiting and reload
        if (serviceWorker.waiting) {
          serviceWorker.waiting.postMessage({ type: "SKIP_WAITING" })
        }
      }
    } catch (error) {
      console.log("[Version Manager] Cache clearing failed:", error)
    }

    // Update timestamp before reload
    localStorage.setItem("app_last_updated", new Date().toISOString())

    // Force reload
    window.location.reload()
  }

  const clearCache = async () => {
    try {
      if ("caches" in window) {
        const cacheNames = await caches.keys()
        await Promise.all(cacheNames.map((name) => caches.delete(name)))
        console.log("[Version Manager] All caches cleared")
        setIsOfflineReady(false)
      }

      if (navigator.serviceWorker.controller) {
        navigator.serviceWorker.controller.postMessage({ type: "CLEAR_CACHE" })
      }
    } catch (error) {
      console.log("[Version Manager] Cache clearing failed:", error)
    }
  }

  const checkCacheStatus = async () => {
    if (navigator.serviceWorker.controller) {
      const messageChannel = new MessageChannel()
      messageChannel.port1.onmessage = (event) => {
        if (event.data.type === "CACHE_STATUS") {
          setIsOfflineReady(event.data.offlineReady || false)
        }
      }
      navigator.serviceWorker.controller.postMessage({ type: "GET_CACHE_STATUS" }, [messageChannel.port2])
    }
  }

  return {
    isNewVersionAvailable,
    currentVersion: CURRENT_VERSION,
    rulesVersion: RULES_VERSION,
    lastUpdated,
    isOfflineReady,
    reloadApp,
    clearCache,
    checkCacheStatus,
  }
}

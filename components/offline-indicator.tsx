"use client"

import { useState, useEffect } from "react"
import { Badge } from "@/components/ui/badge"
import { useI18n } from "@/lib/i18n/context"

export function OfflineIndicator() {
  const [isOnline, setIsOnline] = useState(true)
  const [isOfflineReady, setIsOfflineReady] = useState(false)
  const { t } = useI18n()

  useEffect(() => {
    setIsOnline(navigator.onLine)

    // Listen for online/offline events
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)

    window.addEventListener("online", handleOnline)
    window.addEventListener("offline", handleOffline)

    // Check if service worker indicates offline readiness
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.addEventListener("message", (event) => {
        if (event.data?.type === "VERSION_UPDATE" && event.data?.offlineReady) {
          setIsOfflineReady(true)
        }
      })
    }

    return () => {
      window.removeEventListener("online", handleOnline)
      window.removeEventListener("offline", handleOffline)
    }
  }, [])

  if (isOnline && !isOfflineReady) return null

  return (
    <div className="fixed top-4 right-4 z-50">
      {!isOnline ? (
        <Badge variant="destructive" className="animate-pulse">
          📱 {t("offline.working")}
        </Badge>
      ) : isOfflineReady ? (
        <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100">
          ✅ {t("offline.ready")}
        </Badge>
      ) : null}
    </div>
  )
}

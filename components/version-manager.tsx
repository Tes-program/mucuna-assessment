"use client"

import { useVersionManager } from "@/hooks/use-version-manager"
import { useEffect } from "react"
import { useToast } from "@/hooks/use-toast"
import { useI18n } from "@/lib/i18n/context"
import { Button } from "@/components/ui/button"

export function VersionManager() {
  const { isNewVersionAvailable, currentVersion, clearCache, reloadApp } = useVersionManager()
  const { toast } = useToast()
  const { t } = useI18n()

  useEffect(() => {
    // Clear cache on mount if needed
    const shouldClearCache = sessionStorage.getItem("clear_cache_on_load")
    if (shouldClearCache) {
      clearCache()
      sessionStorage.removeItem("clear_cache_on_load")
    }
  }, [clearCache])

  useEffect(() => {
    if (isNewVersionAvailable) {
      toast({
        title: t("update.available"),
        description: t("update.description"),
        action: (
          <div className="flex gap-2">
            <Button
              size="sm"
              onClick={() => {
                reloadApp()
              }}
            >
              {t("update.update")}
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                // Dismiss toast - user chose "Later"
              }}
            >
              {t("update.later")}
            </Button>
          </div>
        ),
        duration: 0, // Don't auto-dismiss
      })
    }
  }, [isNewVersionAvailable, toast, t, reloadApp])

  // This component doesn't render anything visible
  // It just manages version updates and cache invalidation
  return null
}

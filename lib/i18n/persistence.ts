import type { Locale } from "./context"

const CONFIG_FILE_KEY = "mucuna_i18n_config"
const DEFAULT_CONFIG = {
  defaultLocale: "en" as Locale,
  supportedLocales: ["en", "es", "fr", "pt", "sw"] as Locale[],
  fallbackLocale: "en" as Locale,
  persistenceEnabled: true,
  version: "1.1.0",
}

export type I18nConfig = typeof DEFAULT_CONFIG

export function saveI18nConfig(config: Partial<I18nConfig>) {
  if (typeof window === "undefined") return

  const currentConfig = getI18nConfig()
  const newConfig = { ...currentConfig, ...config }

  try {
    localStorage.setItem(CONFIG_FILE_KEY, JSON.stringify(newConfig))
    console.log("[I18n Persistence] Config saved:", newConfig)
  } catch (error) {
    console.error("[I18n Persistence] Failed to save config:", error)
  }
}

export function getI18nConfig(): I18nConfig {
  if (typeof window === "undefined") return DEFAULT_CONFIG

  try {
    const stored = localStorage.getItem(CONFIG_FILE_KEY)
    if (stored) {
      const parsed = JSON.parse(stored)
      return { ...DEFAULT_CONFIG, ...parsed }
    }
  } catch (error) {
    console.error("[I18n Persistence] Failed to load config:", error)
  }

  return DEFAULT_CONFIG
}

export function resetI18nConfig() {
  if (typeof window === "undefined") return

  localStorage.removeItem(CONFIG_FILE_KEY)
  console.log("[I18n Persistence] Config reset to defaults")
}

export function validateI18nConfig(config: any): config is I18nConfig {
  return (
    config &&
    typeof config.defaultLocale === "string" &&
    Array.isArray(config.supportedLocales) &&
    typeof config.fallbackLocale === "string" &&
    typeof config.persistenceEnabled === "boolean" &&
    typeof config.version === "string"
  )
}

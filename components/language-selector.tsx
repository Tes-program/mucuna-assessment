"use client"

import type React from "react"

import { useI18n, SUPPORTED_LOCALES, LOCALE_LABELS } from "@/lib/i18n/context"

export function LanguageSelector() {
  const { locale, setLocale, t } = useI18n()

  const handleLanguageChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const newLocale = event.target.value as any
    console.log("[v0] Language selector changed to:", newLocale)
    setLocale(newLocale)
    // Force a small delay to ensure state propagation
    setTimeout(() => {
      console.log("[v0] Language change completed, current locale:", newLocale)
    }, 100)
  }

  return (
    <div className="flex items-center gap-2">
      <label htmlFor="language-select" className="text-sm font-medium text-white">
        {t("language.selector")}:
      </label>
      <select
        id="language-select"
        value={locale}
        onChange={handleLanguageChange}
        className="bg-white/10 text-white border border-white/20 rounded px-2 py-1 text-sm font-medium hover:bg-white/20 focus:bg-white/20 focus:outline-none focus:ring-2 focus:ring-white/30"
        aria-label={t("language.selector")}
      >
        {SUPPORTED_LOCALES.map((l) => (
          <option key={l} value={l} className="bg-gray-800 text-white">
            {LOCALE_LABELS[l]}
          </option>
        ))}
      </select>
    </div>
  )
}

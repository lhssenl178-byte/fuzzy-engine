'use client'

import { create } from 'zustand'

import { dictionaries, type Locale } from './i18n'

type LanguageState = {
  locale: Locale
  setLocale: (locale: Locale) => void
}

const LOCALE_STORAGE_KEY = 'mission-locale'

function readInitialLocale(): Locale {
  if (typeof window === 'undefined') return 'ar'
  try {
    const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY)
    if (stored === 'ar' || stored === 'en') return stored
  } catch {
    /* ignore */
  }
  return 'ar'
}

export const useLanguage = create<LanguageState>((set) => ({
  locale: readInitialLocale(),
  setLocale: (locale) => {
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, locale)
    } catch {
      /* ignore */
    }
    set({ locale })
  },
}))

export function getDictionary(locale: Locale) {
  return dictionaries[locale]
}

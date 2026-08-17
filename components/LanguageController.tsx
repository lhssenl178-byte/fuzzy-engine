'use client'

import { useEffect } from 'react'

import { useLanguage, getDictionary } from '@/lib/language-store'

export function LanguageController() {
  const locale = useLanguage((s) => s.locale)

  useEffect(() => {
    const dict = getDictionary(locale)
    document.documentElement.lang = locale
    document.documentElement.dir = dict.dir
  }, [locale])

  return null
}

import { useEffect, useState, type ReactNode } from 'react'
import { AUTH_TRANSLATIONS } from '../i18n/authTranslations'
import type { LanguageCode } from '../types/auth'
import { LanguageContext } from './languageContextInstance'

const STORAGE_KEY = 'arivubridge_language'

function readStoredLanguage(): LanguageCode {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (saved === 'en' || saved === 'ta' || saved === 'hi') {
      return saved
    }
  } catch {
    // Ignore storage errors in restricted browsing contexts
  }
  return 'en'
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<LanguageCode>(readStoredLanguage)

  useEffect(() => {
    document.documentElement.lang = language
    try {
      window.localStorage.setItem(STORAGE_KEY, language)
    } catch {
      // Ignore storage errors in restricted browsing contexts
    }
  }, [language])

  const setLanguage = (code: LanguageCode) => {
    setLanguageState(code)
  }

  return (
    <LanguageContext.Provider
      value={{ language, setLanguage, t: AUTH_TRANSLATIONS[language] }}
    >
      {children}
    </LanguageContext.Provider>
  )
}

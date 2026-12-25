import { createContext } from 'react'
import type { AuthTranslation } from '../i18n/authTranslations'
import type { LanguageCode } from '../types/auth'

export interface LanguageContextValue {
  language: LanguageCode
  setLanguage: (code: LanguageCode) => void
  t: AuthTranslation
}

export const LanguageContext = createContext<LanguageContextValue | undefined>(
  undefined,
)

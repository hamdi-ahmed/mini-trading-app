import { createContext, useContext } from 'react'
import type { Language, Translator } from './types'

export interface LanguageContextValue {
  language: Language
  toggleLanguage: () => void
  t: Translator
}

export const LanguageContext = createContext<LanguageContextValue | null>(null)

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) throw new Error('useLanguage must be used within LanguageProvider')
  return context
}

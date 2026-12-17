import english from './en'
import arabic from './ar'
import type {
  Language,
  LocalizationDictionary,
  TranslationKey,
  TranslationShape,
  TranslationValues,
} from './types'

export const resources = {
  en: english,
  ar: arabic satisfies TranslationShape<typeof english>,
}

export function getMessages(language: Language) {
  return resources[language]
}

export function translate(
  language: Language,
  key: TranslationKey,
  values?: TranslationValues,
): string {
  let message: string | LocalizationDictionary = resources[language]
  for (const segment of key.split('.')) {
    if (typeof message === 'string' || !Object.hasOwn(message, segment)) {
      throw new Error(`Missing ${language} translation: ${key}`)
    }
    message = message[segment]
  }
  if (typeof message !== 'string') throw new Error(`Translation is not a message: ${key}`)
  return message.replace(/\{(\w+)\}/g, (placeholder, name: string) =>
    values && Object.hasOwn(values, name) ? String(values[name]) : placeholder,
  )
}

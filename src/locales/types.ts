import type english from './en'

export interface LocalizationDictionary {
  [key: string]: string | LocalizationDictionary
}

export type TranslationShape<T extends LocalizationDictionary> = {
  [Key in keyof T]: T[Key] extends LocalizationDictionary ? TranslationShape<T[Key]> : string
}

type TranslationPaths<T> = {
  [Key in keyof T & string]: T[Key] extends string ? Key : `${Key}.${TranslationPaths<T[Key]>}`
}[keyof T & string]

export type Language = 'en' | 'ar'
export type LocaleMessages = typeof english
export type TranslationKey = TranslationPaths<LocaleMessages>
export type TranslationValues = Readonly<Record<string, string | number>>
export type Translator = (key: TranslationKey, values?: TranslationValues) => string

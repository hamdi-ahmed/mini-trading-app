import { getMessages, translate } from '@/locales/i18n'
import type { Language, LocaleMessages } from '@/locales/types'
import type { FundRange } from '../types/catalog.types'

type CatalogTranslationKey = Exclude<keyof LocaleMessages['stocks']['catalog'], 'fundRanges'>
type CatalogValue = keyof LocaleMessages['stocks']['values']

export function catalogText(language: Language, key: CatalogTranslationKey): string {
  return getMessages(language).stocks.catalog[key]
}

export function catalogBotStatus(language: Language, status: string): string {
  if (status === 'running') return translate(language, 'stocks.catalog.statusRunning')
  if (status === 'paused') return translate(language, 'stocks.catalog.statusPaused')
  return status
}

export function catalogFundRange(language: Language, range: FundRange): string {
  return getMessages(language).stocks.catalog.fundRanges[range]
}

export function catalogValue(language: Language, value?: string): string | undefined {
  if (value === undefined) return undefined
  const values = getMessages(language).stocks.values
  const isCatalogValue = (key: string): key is CatalogValue => Object.hasOwn(values, key)
  return isCatalogValue(value) ? values[value] : value
}

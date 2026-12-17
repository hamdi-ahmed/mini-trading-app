import type { Language } from '../../../locales/translations'
import { MARKET_CURRENCIES } from '../constants/market.constants'
import type { Market } from '../types/market.types'

export const getLocale = (language: Language) =>
  language === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-US'

export function marketCurrencyFormatter(language: Language, market: Market) {
  return new Intl.NumberFormat(getLocale(language), {
    style: 'currency',
    currency: MARKET_CURRENCIES[market],
    maximumFractionDigits: 2,
  })
}

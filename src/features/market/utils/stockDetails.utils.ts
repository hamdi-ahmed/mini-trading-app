import type { Language, TranslationKey } from '../../../locales/types'
import type { CompanyDetails } from '../types/stock-details.types'

export function saudiSourceKey(details?: CompanyDetails): TranslationKey {
  if (details?.isMock !== false) return 'marketFeed.saudiSource'
  return details.isDelayed ? 'marketFeed.sahmkDelayed' : 'marketFeed.sahmkSnapshot'
}

export function companyMetrics(
  details: CompanyDetails,
  language: Language,
  number: Intl.NumberFormat,
): Array<{ label: TranslationKey; value?: string }> {
  const {
    sector,
    sectorAr,
    industry,
    industryAr,
    marketCap,
    marketCapCurrency,
    peRatio,
    eps,
    epsCurrency,
    averageVolume,
  } = details
  return [
    { label: 'stocks.details.sector', value: language === 'ar' ? (sectorAr ?? sector) : sector },
    {
      label: 'stocks.details.industry',
      value: language === 'ar' ? (industryAr ?? industry) : industry,
    },
    {
      label: 'stocks.details.marketCap',
      value:
        marketCap === undefined ? undefined : `${marketCapCurrency} ${number.format(marketCap)}`,
    },
    {
      label: 'stocks.details.pe',
      value: peRatio === undefined ? undefined : number.format(peRatio),
    },
    {
      label: 'stocks.details.eps',
      value: eps === undefined ? undefined : `${epsCurrency} ${number.format(eps)}`,
    },
    {
      label: 'stocks.details.averageVolume',
      value: averageVolume === undefined ? undefined : number.format(averageVolume),
    },
  ]
}

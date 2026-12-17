import type { Language, TranslationKey } from '../../../locales/translations'
import type { CompanyDetails } from '../types/stock-details.types'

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
    { label: 'detailSector', value: language === 'ar' ? (sectorAr ?? sector) : sector },
    { label: 'detailIndustry', value: language === 'ar' ? (industryAr ?? industry) : industry },
    {
      label: 'detailMarketCap',
      value:
        marketCap === undefined ? undefined : `${marketCapCurrency} ${number.format(marketCap)}`,
    },
    { label: 'detailPe', value: peRatio === undefined ? undefined : number.format(peRatio) },
    {
      label: 'detailEps',
      value: eps === undefined ? undefined : `${epsCurrency} ${number.format(eps)}`,
    },
    {
      label: 'detailAverageVolume',
      value: averageVolume === undefined ? undefined : number.format(averageVolume),
    },
  ]
}

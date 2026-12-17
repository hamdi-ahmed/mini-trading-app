import type { Language } from '../../../locales/translations'
import type { ChartPoint } from '../types/chart.types'
import type { FundRange } from '../types/catalog.types'
import { getLocale } from './format.utils'

export function formatCatalogNumber(
  value: number,
  language: Language,
  maximumFractionDigits = 2,
): string {
  return new Intl.NumberFormat(getLocale(language), { maximumFractionDigits }).format(value)
}

export function formatCatalogCurrency(value: number, currency: string, language: Language): string {
  return new Intl.NumberFormat(getLocale(language), {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(value)
}

export function formatCatalogDate(value: string, language: Language): string {
  const date = new Date(value)
  return new Intl.DateTimeFormat(getLocale(language), { dateStyle: 'medium' }).format(date)
}

export function sliceFundHistoryByRange(points: ChartPoint[], range: FundRange): ChartPoint[] {
  if (range === 'Max' || points.length === 0) return points

  const lastTimestamp = Date.parse(points[points.length - 1].timestamp)
  const latest = new Date(lastTimestamp)
  const start =
    range === 'YTD'
      ? Date.UTC(latest.getUTCFullYear(), 0, 1)
      : lastTimestamp -
        {
          '1W': 7,
          '1M': 30,
          '3M': 90,
          '6M': 180,
          '1Y': 365,
        }[range] *
          24 *
          60 *
          60 *
          1000

  return points.filter((point) => Date.parse(point.timestamp) >= start)
}

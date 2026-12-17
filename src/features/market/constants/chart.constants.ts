import type { TranslationKey } from '../../../locales/types'

export const CHART_STYLES = [
  { value: 'area', label: 'stocks.chart.area' },
  { value: 'line', label: 'stocks.chart.line' },
  { value: 'candle', label: 'stocks.chart.candle' },
] as const satisfies readonly { value: string; label: TranslationKey }[]

export type ChartStyle = (typeof CHART_STYLES)[number]['value']
export const CHART_BOUNDS = {
  width: 720,
  height: 280,
  left: 64,
  right: 700,
  top: 20,
  bottom: 242,
} as const

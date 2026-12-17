export const ChartPeriod = {
  Day: '1D',
  Week: '1W',
  Month: '1M',
  ThreeMonths: '3M',
  SixMonths: '6M',
  Year: '1Y',
  ThreeYears: '3Y',
  YearToDate: 'YTD',
} as const

export type ChartPeriod = (typeof ChartPeriod)[keyof typeof ChartPeriod]

export interface ChartPoint {
  timestamp: string
  close: number
  open?: number
  high?: number
  low?: number
}

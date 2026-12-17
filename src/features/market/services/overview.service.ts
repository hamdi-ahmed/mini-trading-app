import { ENDPOINTS } from '../../../constants/endpoints'
import { isRecord, isTimestamp } from '../../../lib/validation'
import { CHART_INTERVALS } from '../constants/market.constants'
import type { ChartPeriod, ChartPoint } from '../types/chart.types'
import { Market } from '../types/market.types'
import type { AuthenticatedRequest } from '../types/market.types'

export async function loadMarketChart(
  request: AuthenticatedRequest,
  market: Market,
  period: ChartPeriod,
  signal?: AbortSignal,
) {
  const interval = CHART_INTERVALS[period]
  const params =
    market === Market.Saudi
      ? new URLSearchParams({ market, period })
      : new URLSearchParams({ market, symbol: 'SPY', period, interval })
  const path = market === Market.Saudi ? ENDPOINTS.market.chart : ENDPOINTS.feed.history()
  const data = await request(`${path}?${params}`, { signal })
  if (
    !isRecord(data) ||
    data.market !== market ||
    data.period !== period ||
    (market === Market.Saudi && data.symbol !== 'TASI') ||
    (market === Market.US &&
      (data.symbol !== 'SPY' || data.feed !== 'iex' || data.interval !== interval))
  ) {
    throw new Error('Invalid market chart response')
  }
  const points = market === Market.Saudi ? data.points : data.bars
  if (!Array.isArray(points)) throw new Error('Invalid market chart points')
  return parseChartPoints(points)
}

export function parseChartPoints(points: unknown[]): ChartPoint[] {
  return points
    .map((point: unknown): ChartPoint => {
      if (
        !isRecord(point) ||
        !isTimestamp(point.timestamp) ||
        typeof point.close !== 'number' ||
        !Number.isFinite(point.close) ||
        point.close <= 0
      )
        throw new Error('Invalid market chart point')
      const { open, high, low, close } = point
      if (open != null || high != null || low != null) {
        if (
          typeof open !== 'number' ||
          typeof high !== 'number' ||
          typeof low !== 'number' ||
          ![open, high, low].every((price) => Number.isFinite(price) && price > 0) ||
          high < Math.max(open, close) ||
          low > Math.min(open, close)
        )
          throw new Error('Invalid market chart OHLC')
        return { timestamp: point.timestamp, open, high, low, close }
      }
      return { timestamp: point.timestamp, close }
    })
    .sort((a, b) => Date.parse(a.timestamp) - Date.parse(b.timestamp))
}

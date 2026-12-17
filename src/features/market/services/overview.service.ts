import type { Language } from '../../../locales/translations'
import { isRecord, isTimestamp } from '../../../lib/validation'
import { CHART_INTERVALS } from '../constants/market.constants'
import type { ChartPeriod, ChartPoint } from '../types/chart.types'
import type { NewsArticle, NewsDetails } from '../types/news.types'
import { Market } from '../types/market.types'
import type { AuthenticatedRequest } from '../types/market.types'
import { gatewayPath } from './market.service'

export async function loadMarketChart(request: AuthenticatedRequest, market: Market, period: ChartPeriod, signal: AbortSignal) {
  const interval = CHART_INTERVALS[period]
  const params = market === Market.Saudi ? new URLSearchParams({ market, period })
    : new URLSearchParams({ market, symbol: 'SPY', period, interval })
  const path = market === Market.Saudi ? '/v1/market/charts' : `${gatewayPath()}/history`
  const data = await request(`${path}?${params}`, { signal })
  if (!isRecord(data) || data.market !== market || data.period !== period ||
    (market === Market.Saudi && data.symbol !== 'TASI') ||
    (market === Market.US && (data.symbol !== 'SPY' || data.feed !== 'iex' || data.interval !== interval))) {
    throw new Error('Invalid market chart response')
  }
  const points = market === Market.Saudi ? data.points : data.bars
  if (!Array.isArray(points)) throw new Error('Invalid market chart points')
  return parseChartPoints(points)
}

export function parseChartPoints(points: unknown[]): ChartPoint[] {
  return points.map((point: unknown): ChartPoint => {
    if (!isRecord(point) || !isTimestamp(point.timestamp) || typeof point.close !== 'number' ||
      !Number.isFinite(point.close) || point.close <= 0) throw new Error('Invalid market chart point')
    const { open, high, low, close } = point
    if (open != null || high != null || low != null) {
      if (typeof open !== 'number' || typeof high !== 'number' || typeof low !== 'number' ||
        ![open, high, low].every((price) => Number.isFinite(price) && price > 0) ||
        high < Math.max(open, close) || low > Math.min(open, close)) throw new Error('Invalid market chart OHLC')
      return { timestamp: point.timestamp, open, high, low, close }
    }
    return { timestamp: point.timestamp, close }
  }).sort((a, b) => Date.parse(a.timestamp) - Date.parse(b.timestamp))
}

function parseArticle(item: unknown, market: Market): NewsArticle {
  if (!isRecord(item) || item.market !== market || typeof item.id !== 'string' || !item.id ||
    typeof item.title !== 'string' || typeof item.summary !== 'string' || typeof item.source !== 'string' ||
    !isTimestamp(item.publishedAt)) throw new Error('Invalid news article')
  return { id: item.id, title: item.title, summary: item.summary, source: item.source, publishedAt: item.publishedAt }
}

export async function loadMarketNews(request: AuthenticatedRequest, market: Market, language: Language, signal: AbortSignal) {
  const params = new URLSearchParams({ market, lang: language, limit: '6' })
  const data = await request(`/v1/news?${params}`, { signal })
  if (!Array.isArray(data)) throw new Error('Invalid news response')
  return data.map((item: unknown) => parseArticle(item, market))
}

export async function loadNewsDetails(request: AuthenticatedRequest, id: string, language: Language, signal: AbortSignal): Promise<NewsDetails> {
  const data = await request(`/v1/news/${encodeURIComponent(id)}?${new URLSearchParams({ lang: language })}`, { signal })
  if (!isRecord(data) || (data.market !== Market.Saudi && data.market !== Market.US)) throw new Error('Invalid news market')
  const market = data.market
  const article = parseArticle(data, market)
  if (article.id !== id || !Array.isArray(data.content) ||
    !data.content.every((paragraph: unknown): paragraph is string => typeof paragraph === 'string') ||
    typeof data.highlight !== 'string') throw new Error('Invalid news details')
  return { ...article, market, content: data.content, highlight: data.highlight }
}

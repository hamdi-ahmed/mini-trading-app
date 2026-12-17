import { isRecord } from '../../../lib/validation'
import { ENDPOINTS } from '../../../constants/endpoints'
import { CHART_INTERVALS } from '../constants/market.constants'
import type { ChartPeriod } from '../types/chart.types'
import { Market } from '../types/market.types'
import type { AuthenticatedRequest } from '../types/market.types'
import type { CompanyDetails, StockTrade } from '../types/stock-details.types'
import { parseChartPoints } from './overview.service'

function optionalText(value: unknown): string | undefined {
  if (value == null || value === '') return undefined
  if (typeof value !== 'string') throw new Error('Invalid stock details text')
  return value
}

function optionalNumber(value: unknown): number | undefined {
  if (value == null) return undefined
  if (typeof value !== 'number' || !Number.isFinite(value))
    throw new Error('Invalid stock details number')
  return value
}

export async function loadCompanyDetails(
  request: AuthenticatedRequest,
  market: Market,
  symbol: string,
  signal: AbortSignal,
): Promise<CompanyDetails> {
  const path =
    market === Market.Saudi
      ? `${ENDPOINTS.market.stock(symbol)}?market=${Market.Saudi}`
      : `${ENDPOINTS.feed.fundamentals()}?${new URLSearchParams({ market, symbol })}`
  const data = await request(path, { signal })
  if (
    !isRecord(data) ||
    data.market !== market ||
    data.symbol !== symbol ||
    (market === Market.Saudi && (data.currency !== 'SAR' || typeof data.isMock !== 'boolean')) ||
    (market === Market.US &&
      (data.provider !== 'fmp' ||
        !Array.isArray(data.issues) ||
        data.issues.some(
          (issue: unknown) =>
            !isRecord(issue) ||
            !['profile', 'ratios', 'earnings'].includes(String(issue.source)) ||
            typeof issue.message !== 'string',
        )))
  ) {
    throw new Error('Invalid stock details response')
  }
  const marketCap = optionalNumber(data.marketCap)
  const eps = optionalNumber(data.eps)
  const marketCapCurrency = market === Market.Saudi ? 'SAR' : optionalText(data.marketCapCurrency)
  const epsCurrency = market === Market.Saudi ? 'SAR' : optionalText(data.epsCurrency)
  if (
    (marketCap !== undefined && (!marketCapCurrency || !/^[A-Z]{3}$/.test(marketCapCurrency))) ||
    (eps !== undefined && (!epsCurrency || !/^[A-Z]{3}$/.test(epsCurrency)))
  )
    throw new Error('Invalid fundamentals currency')
  return {
    name: optionalText(data.name),
    nameAr: optionalText(data.nameAr),
    sector: optionalText(data.sector),
    sectorAr: optionalText(data.sectorAr),
    industry: optionalText(data.industry),
    industryAr: optionalText(data.industryAr),
    description: optionalText(data.description),
    descriptionAr: optionalText(data.descriptionAr),
    exchange: optionalText(data.exchange),
    price: optionalNumber(data.lastPrice),
    previousClose: optionalNumber(data.previousClose),
    changePercent: optionalNumber(data.changePercent),
    dayOpen: optionalNumber(data.open),
    dayHigh: optionalNumber(data.dayHigh),
    dayLow: optionalNumber(data.dayLow),
    volume: optionalNumber(data.volume),
    bid: optionalNumber(data.bidPrice),
    ask: optionalNumber(data.askPrice),
    marketCap,
    marketCapCurrency,
    peRatio: optionalNumber(data.peRatio),
    eps,
    epsCurrency,
    averageVolume: optionalNumber(data.averageVolume),
    isMock: typeof data.isMock === 'boolean' ? data.isMock : undefined,
    partial: Array.isArray(data.issues) && data.issues.length > 0,
  }
}

export async function loadStockHistory(
  request: AuthenticatedRequest,
  market: Market,
  symbol: string,
  period: ChartPeriod,
  signal: AbortSignal,
) {
  const interval = CHART_INTERVALS[period]
  const params = new URLSearchParams({ market, symbol, period, interval })
  const path = market === Market.Saudi ? ENDPOINTS.market.history(symbol) : ENDPOINTS.feed.history()
  if (market === Market.Saudi) params.delete('symbol')
  const data = await request(`${path}?${params}`, { signal })
  if (
    !isRecord(data) ||
    data.symbol !== symbol ||
    data.market !== market ||
    data.period !== period ||
    data.interval !== interval ||
    !Array.isArray(data.bars) ||
    (market === Market.Saudi && data.isMock !== true) ||
    (market === Market.US && data.feed !== 'iex')
  ) {
    throw new Error('Invalid stock history response')
  }
  return parseChartPoints(data.bars)
}

export async function loadStockTrades(
  request: AuthenticatedRequest,
  market: Market,
  symbol: string,
  signal: AbortSignal,
): Promise<StockTrade[]> {
  const path =
    market === Market.Saudi
      ? `${ENDPOINTS.market.trades(symbol)}?market=${Market.Saudi}`
      : `${ENDPOINTS.feed.trades()}?${new URLSearchParams({ market, symbol })}`
  const data = await request(path, { signal })
  if (
    !isRecord(data) ||
    data.market !== market ||
    data.symbol !== symbol ||
    !Array.isArray(data.trades) ||
    (market === Market.Saudi && data.isMock !== true) ||
    (market === Market.US && data.feed !== 'iex')
  )
    throw new Error('Invalid trade tape')
  return data.trades.map((trade: unknown): StockTrade => {
    if (
      !isRecord(trade) ||
      typeof trade.id !== 'string' ||
      !trade.id ||
      typeof trade.executedAt !== 'string' ||
      !Number.isFinite(Date.parse(trade.executedAt)) ||
      typeof trade.price !== 'number' ||
      !Number.isFinite(trade.price) ||
      trade.price <= 0 ||
      typeof trade.quantity !== 'number' ||
      !Number.isFinite(trade.quantity) ||
      trade.quantity <= 0
    ) {
      throw new Error('Invalid trade')
    }
    return {
      id: trade.id,
      executedAt: trade.executedAt,
      price: trade.price,
      quantity: trade.quantity,
    }
  })
}

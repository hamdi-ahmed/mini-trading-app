import type { AuthenticatedRequest, Market } from '../types/market.types'
import { gatewayPath } from './market.service'
import { parseChartPoints } from './overview.service'
import type { ChartPeriod } from './overview.service'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

function optionalText(value: unknown): string | undefined {
  if (value == null || value === '') return undefined
  if (typeof value !== 'string') throw new Error('Invalid stock details text')
  return value
}

function optionalNumber(value: unknown): number | undefined {
  if (value == null) return undefined
  if (typeof value !== 'number' || !Number.isFinite(value)) throw new Error('Invalid stock details number')
  return value
}

export interface CompanyDetails {
  name?: string
  nameAr?: string
  sector?: string
  sectorAr?: string
  industry?: string
  industryAr?: string
  description?: string
  descriptionAr?: string
  exchange?: string
  price?: number
  previousClose?: number
  changePercent?: number
  dayOpen?: number
  dayHigh?: number
  dayLow?: number
  volume?: number
  bid?: number
  ask?: number
  marketCap?: number
  marketCapCurrency?: string
  peRatio?: number
  eps?: number
  epsCurrency?: string
  averageVolume?: number
  isMock?: boolean
  partial?: boolean
}

export async function loadCompanyDetails(request: AuthenticatedRequest, market: Market, symbol: string, signal: AbortSignal): Promise<CompanyDetails> {
  const path = market === 'SA' ? `/v1/market/stocks/${encodeURIComponent(symbol)}?market=SA`
    : `${gatewayPath()}/fundamentals?${new URLSearchParams({ market, symbol })}`
  const data = await request(path, { signal })
  if (!isRecord(data) || data.market !== market || data.symbol !== symbol ||
    (market === 'SA' && (data.currency !== 'SAR' || typeof data.isMock !== 'boolean')) ||
    (market === 'US' && (data.provider !== 'fmp' || !Array.isArray(data.issues) ||
      data.issues.some((issue: unknown) => !isRecord(issue) ||
        !['profile', 'ratios', 'earnings'].includes(String(issue.source)) || typeof issue.message !== 'string')))) {
    throw new Error('Invalid stock details response')
  }
  const marketCap = optionalNumber(data.marketCap)
  const eps = optionalNumber(data.eps)
  const marketCapCurrency = market === 'SA' ? 'SAR' : optionalText(data.marketCapCurrency)
  const epsCurrency = market === 'SA' ? 'SAR' : optionalText(data.epsCurrency)
  if ((marketCap !== undefined && (!marketCapCurrency || !/^[A-Z]{3}$/.test(marketCapCurrency))) ||
    (eps !== undefined && (!epsCurrency || !/^[A-Z]{3}$/.test(epsCurrency)))) throw new Error('Invalid fundamentals currency')
  return {
    name: optionalText(data.name), nameAr: optionalText(data.nameAr), sector: optionalText(data.sector),
    sectorAr: optionalText(data.sectorAr), industry: optionalText(data.industry), industryAr: optionalText(data.industryAr),
    description: optionalText(data.description), descriptionAr: optionalText(data.descriptionAr),
    exchange: optionalText(data.exchange), price: optionalNumber(data.lastPrice), previousClose: optionalNumber(data.previousClose),
    changePercent: optionalNumber(data.changePercent), dayOpen: optionalNumber(data.open), dayHigh: optionalNumber(data.dayHigh),
    dayLow: optionalNumber(data.dayLow), volume: optionalNumber(data.volume), bid: optionalNumber(data.bidPrice),
    ask: optionalNumber(data.askPrice), marketCap, marketCapCurrency, peRatio: optionalNumber(data.peRatio),
    eps, epsCurrency, averageVolume: optionalNumber(data.averageVolume),
    isMock: typeof data.isMock === 'boolean' ? data.isMock : undefined,
    partial: Array.isArray(data.issues) && data.issues.length > 0,
  }
}

export async function loadStockHistory(request: AuthenticatedRequest, market: Market, symbol: string, period: ChartPeriod, signal: AbortSignal) {
  const interval = period === '1D' ? '5m' : period === '1W' ? '1h' : '1d'
  const params = new URLSearchParams({ market, symbol, period, interval })
  const path = market === 'SA' ? `/v1/market/stocks/${encodeURIComponent(symbol)}/history` : `${gatewayPath()}/history`
  if (market === 'SA') params.delete('symbol')
  const data = await request(`${path}?${params}`, { signal })
  if (!isRecord(data) || data.symbol !== symbol || data.market !== market || data.period !== period ||
    data.interval !== interval || !Array.isArray(data.bars) ||
    (market === 'SA' && data.isMock !== true) || (market === 'US' && data.feed !== 'iex')) {
    throw new Error('Invalid stock history response')
  }
  return parseChartPoints(data.bars)
}

export interface StockTrade { id: string; executedAt: string; price: number; quantity: number }

export async function loadStockTrades(request: AuthenticatedRequest, market: Market, symbol: string, signal: AbortSignal): Promise<StockTrade[]> {
  const path = market === 'SA' ? `/v1/market/stocks/${encodeURIComponent(symbol)}/trades?market=SA`
    : `${gatewayPath()}/trades?${new URLSearchParams({ market, symbol })}`
  const data = await request(path, { signal })
  if (!isRecord(data) || data.market !== market || data.symbol !== symbol || !Array.isArray(data.trades) ||
    (market === 'SA' && data.isMock !== true) || (market === 'US' && data.feed !== 'iex')) throw new Error('Invalid trade tape')
  return data.trades.map((trade: unknown): StockTrade => {
    if (!isRecord(trade) || typeof trade.id !== 'string' || !trade.id || typeof trade.executedAt !== 'string' ||
      !Number.isFinite(Date.parse(trade.executedAt)) || typeof trade.price !== 'number' || !Number.isFinite(trade.price) ||
      trade.price <= 0 || typeof trade.quantity !== 'number' || !Number.isFinite(trade.quantity) || trade.quantity <= 0) {
      throw new Error('Invalid trade')
    }
    return { id: trade.id, executedAt: trade.executedAt, price: trade.price, quantity: trade.quantity }
  })
}

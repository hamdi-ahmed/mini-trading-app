import { isRecord, isTimestamp } from '../../../lib/validation'
import type {
  BotChartPeriod,
  BotActivity,
  CatalogMarket,
  FundAssetAllocation,
  FundDocument,
  FundHistory,
  FundZakatEntry,
  MutualFund,
  MutualFundDetails,
  MutualFundProfile,
  TradingBot,
  TradingBotDetails,
} from '../types/catalog.types'
import type { ChartPoint } from '../types/chart.types'
import { ChartPeriod } from '../types/chart.types'
import { Market } from '../types/market.types'

const BOT_PERIODS: readonly BotChartPeriod[] = Object.values(ChartPeriod)
const BOT_MARKETS: readonly CatalogMarket[] = Object.values(Market)

function requiredText(value: unknown, label: string): string {
  if (typeof value !== 'string' || value.trim() === '') throw new Error(`Invalid ${label}`)
  return value
}

function optionalText(value: unknown, label: string): string | undefined {
  if (value == null || value === '') return undefined
  return requiredText(value, label)
}

function requiredNumber(value: unknown, label: string, minimum = Number.NEGATIVE_INFINITY): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < minimum)
    throw new Error(`Invalid ${label}`)
  return value
}

function requiredInteger(value: unknown, label: string, minimum = 0): number {
  const parsed = requiredNumber(value, label, minimum)
  if (!Number.isInteger(parsed)) throw new Error(`Invalid ${label}`)
  return parsed
}

function optionalNumber(
  value: unknown,
  label: string,
  minimum = Number.NEGATIVE_INFINITY,
): number | undefined {
  if (value == null) return undefined
  return requiredNumber(value, label, minimum)
}

function parseFundProfile(value: unknown): MutualFundProfile | undefined {
  if (value == null) return undefined
  if (!isRecord(value)) throw new Error('Invalid mutual fund profile')

  const assetAllocation =
    value.assetAllocation == null ? undefined : parseAssetAllocation(value.assetAllocation)
  const documents = value.documents == null ? undefined : parseFundDocuments(value.documents)
  const zakatHistory =
    value.zakatHistory == null ? undefined : parseZakatHistory(value.zakatHistory)

  return {
    category: optionalText(value.category, 'fund category'),
    riskLevel: optionalText(value.riskLevel, 'fund risk level'),
    dividendFrequency: optionalText(value.dividendFrequency, 'dividend frequency'),
    evaluationFrequency: optionalText(value.evaluationFrequency, 'evaluation frequency'),
    minimumSubscription: optionalNumber(value.minimumSubscription, 'minimum subscription', 0),
    minimumAdditionalSubscription: optionalNumber(
      value.minimumAdditionalSubscription,
      'minimum additional subscription',
      0,
    ),
    minimumRedemption: optionalNumber(value.minimumRedemption, 'minimum redemption', 0),
    minimumLevelFundAmount: optionalNumber(value.minimumLevelFundAmount, 'minimum fund amount', 0),
    subscriptionFeePercent: optionalNumber(value.subscriptionFeePercent, 'subscription fee', 0),
    redemptionFeePercent: optionalNumber(value.redemptionFeePercent, 'redemption fee', 0),
    inceptionDate: optionalText(value.inceptionDate, 'fund inception date'),
    inceptionPrice: optionalNumber(value.inceptionPrice, 'fund inception price', 0),
    lastPricingDate: optionalText(value.lastPricingDate, 'fund pricing date'),
    changeSinceInceptionPercent: optionalNumber(
      value.changeSinceInceptionPercent,
      'fund inception change',
    ),
    assetAllocation,
    documents,
    zakatNote: optionalText(value.zakatNote, 'zakat note'),
    zakatHistory,
  }
}

function parseAssetAllocation(value: unknown): FundAssetAllocation[] {
  if (!Array.isArray(value)) throw new Error('Invalid fund asset allocation')
  return value.map((item: unknown) => {
    if (!isRecord(item)) throw new Error('Invalid fund asset allocation item')
    const min = requiredNumber(item.min, 'fund allocation minimum', 0)
    const max = requiredNumber(item.max, 'fund allocation maximum', 0)
    if (min > max || max > 100) throw new Error('Invalid fund asset allocation range')
    return { key: requiredText(item.key, 'fund allocation key'), min, max }
  })
}

function parseFundDocuments(value: unknown): FundDocument[] {
  if (!Array.isArray(value)) throw new Error('Invalid fund documents')
  return value.map((item: unknown) => {
    if (!isRecord(item)) throw new Error('Invalid fund document')
    const href = requiredText(item.href, 'fund document URL')
    const isSafeRelative = href.startsWith('/') && !href.startsWith('//')
    const isSafeWebUrl = /^https?:\/\//i.test(href)
    if (href !== '#' && !isSafeRelative && !isSafeWebUrl)
      throw new Error('Invalid fund document URL')
    return { key: requiredText(item.key, 'fund document name'), href }
  })
}

function parseZakatHistory(value: unknown): FundZakatEntry[] {
  if (!Array.isArray(value)) throw new Error('Invalid fund zakat history')
  return value.map((item: unknown) => {
    if (!isRecord(item)) throw new Error('Invalid fund zakat entry')
    return {
      year: requiredInteger(item.year, 'fund zakat year', 1900),
      amountPerYear: requiredNumber(item.amountPerYear, 'fund zakat amount', 0),
    }
  })
}

export function parseMutualFund(value: unknown): MutualFund {
  if (
    !isRecord(value) ||
    value.market !== 'MF' ||
    value.currency !== 'SAR' ||
    typeof value.isMock !== 'boolean'
  ) {
    throw new Error('Invalid mutual fund response')
  }
  const nav = requiredNumber(value.nav, 'fund NAV', Number.MIN_VALUE)
  const previousNav = requiredNumber(value.previousNav, 'previous fund NAV', Number.MIN_VALUE)
  const navAsOf = requiredText(value.navAsOf, 'fund NAV timestamp')
  if (!isTimestamp(navAsOf)) throw new Error('Invalid fund NAV timestamp')

  return {
    symbol: requiredText(value.symbol, 'fund symbol'),
    name: requiredText(value.name, 'fund name'),
    provider: optionalText(value.provider, 'fund provider'),
    market: 'MF',
    currency: 'SAR',
    sector: optionalText(value.sector, 'fund sector'),
    industry: optionalText(value.industry, 'fund industry'),
    nav,
    previousNav,
    change: requiredNumber(value.change, 'fund NAV change'),
    changePercent: requiredNumber(value.changePercent, 'fund NAV change percentage'),
    navAsOf,
    isMock: value.isMock,
  }
}

export function parseMutualFundDetails(value: unknown, expectedSymbol: string): MutualFundDetails {
  if (!isRecord(value) || value.symbol !== expectedSymbol)
    throw new Error('Invalid mutual fund details response')
  return { ...parseMutualFund(value), profile: parseFundProfile(value.profile) }
}

export function parseFundHistory(value: unknown, expectedSymbol: string): FundHistory {
  if (
    !isRecord(value) ||
    value.symbol !== expectedSymbol ||
    value.market !== 'MF' ||
    value.currency !== 'SAR' ||
    typeof value.isMock !== 'boolean' ||
    !Array.isArray(value.points)
  ) {
    throw new Error('Invalid mutual fund history response')
  }

  const points = value.points.map((point: unknown): ChartPoint => {
    if (
      !isRecord(point) ||
      typeof point.date !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(point.date) ||
      !Number.isFinite(Date.parse(`${point.date}T00:00:00.000Z`)) ||
      new Date(`${point.date}T00:00:00.000Z`).toISOString().slice(0, 10) !== point.date
    ) {
      throw new Error('Invalid mutual fund history point')
    }
    return {
      timestamp: `${point.date}T00:00:00.000Z`,
      close: requiredNumber(point.nav, 'historical NAV', Number.MIN_VALUE),
    }
  })

  if (points.some((point, index) => index > 0 && point.timestamp <= points[index - 1].timestamp)) {
    throw new Error('Mutual fund history must be in ascending order')
  }

  return { symbol: expectedSymbol, currency: 'SAR', isMock: value.isMock, points }
}

export function parseTradingBot(value: unknown): TradingBot {
  if (
    !isRecord(value) ||
    (value.market !== 'SA' && value.market !== 'US') ||
    !Array.isArray(value.symbols) ||
    value.symbols.some((symbol: unknown) => typeof symbol !== 'string' || symbol.trim() === '') ||
    (value.isMock != null && typeof value.isMock !== 'boolean')
  ) {
    throw new Error('Invalid trading bot response')
  }

  const winRate = requiredNumber(value.winRate, 'bot win rate', 0)
  if (winRate > 100) throw new Error('Invalid bot win rate')

  return {
    id: requiredText(value.id, 'bot id'),
    name: requiredText(value.name, 'bot name'),
    strategy: requiredText(value.strategy, 'bot strategy'),
    market: value.market,
    status: requiredText(value.status, 'bot status'),
    capital: requiredNumber(value.capital, 'bot capital', 0),
    pnl: requiredNumber(value.pnl, 'bot P&L'),
    winRate,
    trades: requiredInteger(value.trades, 'bot trades'),
    symbols: value.symbols as string[],
    isMock: value.isMock === true,
  }
}

function parseChartPoint(value: unknown): ChartPoint {
  if (!isRecord(value) || !isTimestamp(value.timestamp)) throw new Error('Invalid bot chart point')
  const close = requiredNumber(value.close, 'bot chart close')
  const open = optionalNumber(value.open, 'bot chart open')
  const high = optionalNumber(value.high, 'bot chart high')
  const low = optionalNumber(value.low, 'bot chart low')
  if (
    (high !== undefined && high < Math.max(close, open ?? close)) ||
    (low !== undefined && low > Math.min(close, open ?? close)) ||
    (high === undefined) !== (low === undefined)
  ) {
    throw new Error('Invalid bot chart range')
  }
  return { timestamp: value.timestamp, close, open, high, low }
}

function parseBotActivity(value: unknown, expectedBotId: string): BotActivity[] | undefined {
  if (value == null) return undefined
  if (!Array.isArray(value)) throw new Error('Invalid bot activity feed')
  return value.map((item: unknown) => {
    if (!isRecord(item) || item.botId !== expectedBotId)
      throw new Error('Invalid bot activity item')
    const price =
      item.price == null ? undefined : requiredNumber(item.price, 'bot activity price', 0)
    return {
      id: requiredText(item.id, 'bot activity id'),
      botId: expectedBotId,
      type: requiredText(item.type, 'bot activity type'),
      symbol: requiredText(item.symbol, 'bot activity symbol'),
      price,
      minutesAgo: requiredInteger(item.minutesAgo, 'bot activity age'),
    }
  })
}

export function parseTradingBotDetails(value: unknown, expectedId: string): TradingBotDetails {
  if (
    !isRecord(value) ||
    value.id !== expectedId ||
    !isRecord(value.priceRange) ||
    !isRecord(value.chartPoints)
  ) {
    throw new Error('Invalid trading bot details response')
  }
  const priceRange = {
    min: requiredNumber(value.priceRange.min, 'bot minimum price', 0),
    max: requiredNumber(value.priceRange.max, 'bot maximum price', 0),
  }
  if (priceRange.min > priceRange.max) throw new Error('Invalid bot price range')

  const chartPoints: TradingBotDetails['chartPoints'] = {}
  for (const [period, points] of Object.entries(value.chartPoints)) {
    if (!BOT_PERIODS.includes(period as BotChartPeriod) || !Array.isArray(points))
      throw new Error('Invalid bot chart series')
    const parsedPoints = points.map(parseChartPoint)
    if (
      parsedPoints.some(
        (point, index) => index > 0 && point.timestamp <= parsedPoints[index - 1].timestamp,
      )
    ) {
      throw new Error('Bot chart points must be in ascending order')
    }
    chartPoints[period as BotChartPeriod] = parsedPoints
  }

  return {
    ...parseTradingBot(value),
    runtimeHours: requiredNumber(value.runtimeHours, 'bot runtime', 0),
    last24hTrades: requiredInteger(value.last24hTrades, 'bot recent trades'),
    priceRange,
    networks: requiredInteger(value.networks, 'bot networks'),
    gridProfit: requiredNumber(value.gridProfit, 'bot grid profit'),
    fees: requiredNumber(value.fees, 'bot fees', 0),
    chartPoints,
    activity: parseBotActivity(value.activity, expectedId),
  }
}

export function parseMutualFunds(value: unknown): MutualFund[] {
  if (!Array.isArray(value)) throw new Error('Invalid mutual fund list')
  return value.map(parseMutualFund)
}

export function parseTradingBots(value: unknown): TradingBot[] {
  if (!Array.isArray(value)) throw new Error('Invalid trading bot list')
  return value.map(parseTradingBot)
}

export const botChartPeriods = BOT_PERIODS
export const botMarkets = BOT_MARKETS

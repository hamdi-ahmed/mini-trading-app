import { PRICE_STALE_MS } from '../constants/market.constants'
import type { FeedConnection, FeedMode, Instrument, LiveQuote, Observation, SaudiStock } from '../types/market.types'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)
const isTimestamp = (value: unknown): value is string =>
  typeof value === 'string' && Number.isFinite(Date.parse(value))

function observation(value: unknown, allowZero = false): Observation | undefined {
  if (value == null) return undefined
  if (!isRecord(value) || typeof value.value !== 'number' || !Number.isFinite(value.value) || (allowZero ? value.value < 0 : value.value <= 0) ||
    !isTimestamp(value.asOf) || typeof value.sequence !== 'number' || !Number.isSafeInteger(value.sequence) || value.sequence < 0) {
    throw new Error('Invalid price observation')
  }
  return { value: value.value, asOf: value.asOf, sequence: value.sequence }
}

export function parseInstruments(value: unknown): Instrument[] {
  if (!Array.isArray(value)) throw new Error('Invalid instrument response')
  return value.map((item: unknown) => {
    if (!isRecord(item) || typeof item.id !== 'string' || !item.id || item.market !== 'US' ||
      typeof item.symbol !== 'string' || !item.symbol || typeof item.name !== 'string' ||
      item.currency !== 'USD' || typeof item.exchange !== 'string' || !item.exchange || typeof item.tradable !== 'boolean') {
      throw new Error('Invalid instrument identity')
    }
    return { id: item.id, market: 'US', symbol: item.symbol, name: item.name, currency: 'USD', exchange: item.exchange, tradable: item.tradable }
  })
}

export function parseSaudiStocks(value: unknown): SaudiStock[] {
  if (!Array.isArray(value)) throw new Error('Invalid Saudi stock response')
  return value.map((item: unknown) => {
    if (!isRecord(item) || item.market !== 'SA' || item.currency !== 'SAR' ||
      typeof item.symbol !== 'string' || !item.symbol || typeof item.name !== 'string' ||
      typeof item.nameAr !== 'string' || typeof item.lastPrice !== 'number' ||
      !Number.isFinite(item.lastPrice) || item.lastPrice <= 0 || typeof item.isMock !== 'boolean' ||
      (item.changePercent !== undefined && (typeof item.changePercent !== 'number' || !Number.isFinite(item.changePercent)))) {
      throw new Error('Invalid Saudi stock')
    }
    return { symbol: item.symbol, name: item.name, nameAr: item.nameAr, price: item.lastPrice, isMock: item.isMock,
      changePercent: item.changePercent }
  })
}

export function parseLiveQuote(value: unknown, priceSource: LiveQuote['priceSource']): LiveQuote {
  if (!isRecord(value) || typeof value.instrumentId !== 'string' || !value.instrumentId ||
    value.provider !== 'alpaca' || value.feed !== 'iex' || !isTimestamp(value.receivedAt) ||
    (value.session !== 'open' && value.session !== 'closed' && value.session !== 'extended' && value.session !== 'unknown')) {
    throw new Error('Invalid live quote')
  }
  return { instrumentId: value.instrumentId, session: value.session, receivedAt: value.receivedAt, priceSource,
    price: observation(value.price), previousClose: observation(value.previousClose), bid: observation(value.bid),
    ask: observation(value.ask), dayOpen: observation(value.dayOpen), dayHigh: observation(value.dayHigh),
    dayLow: observation(value.dayLow), volume: observation(value.volume, true) }
}

function newest(previous?: Observation, incoming?: Observation): Observation | undefined {
  if (!previous) return incoming
  if (!incoming) return previous
  const difference = Date.parse(incoming.asOf) - Date.parse(previous.asOf)
  return difference > 0 || (difference === 0 && incoming.sequence > previous.sequence) ? incoming : previous
}

export function mergeLiveQuote(previous: LiveQuote | undefined, incoming: LiveQuote): LiveQuote {
  if (!previous) return incoming
  if (previous.instrumentId !== incoming.instrumentId) throw new Error('Mismatched instrument identity')
  const latest = Date.parse(incoming.receivedAt) >= Date.parse(previous.receivedAt) ? incoming : previous
  const price = newest(previous.price, incoming.price)
  const samePrice = price && incoming.price && price.value === incoming.price.value &&
    price.asOf === incoming.price.asOf && price.sequence === incoming.price.sequence
  const priceSource = price === incoming.price || (samePrice && incoming.priceSource === 'stream')
    ? incoming.priceSource : previous.priceSource
  return { ...latest, price, priceSource, previousClose: newest(previous.previousClose, incoming.previousClose),
    bid: newest(previous.bid, incoming.bid), ask: newest(previous.ask, incoming.ask),
    dayOpen: newest(previous.dayOpen, incoming.dayOpen), dayHigh: newest(previous.dayHigh, incoming.dayHigh),
    dayLow: newest(previous.dayLow, incoming.dayLow), volume: newest(previous.volume, incoming.volume) }
}

export function iexDailyValue(quote: LiveQuote | undefined, observation: Observation | undefined): number | undefined {
  if (!quote?.price || !observation) return undefined
  const date = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' })
  return date.format(new Date(quote.price.asOf)) === date.format(new Date(observation.asOf)) ? observation.value : undefined
}

export function quoteStatus(quote: LiveQuote | undefined, mode: FeedMode, connection: FeedConnection, now: number) {
  if (mode === 'unsupported') return 'unsupported'
  if (connection === 'unavailable') return 'unavailable'
  if (connection === 'reconnecting') return 'reconnecting'
  if (!quote?.price) return 'loading'
  if (quote.session === 'closed') return 'closed'
  if (quote.session === 'extended') return 'extended'
  const age = now - Date.parse(quote.price.asOf)
  if (quote.session !== 'open' || age < -5_000 || age > PRICE_STALE_MS) return 'stale'
  return connection === 'connected' && mode === 'streaming' && quote.priceSource === 'stream' ? 'live' : 'snapshot'
}

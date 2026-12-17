import { SAUDI_SYMBOLS, US_SYMBOLS } from '../constants/market.constants'
import { Market } from '../types/market.types'
import type { AuthenticatedRequest, Instrument } from '../types/market.types'
import { parseInstruments, parseLiveQuote, parseSaudiStocks } from '../utils/market.utils'

const gateway = import.meta.env.VITE_MARKET_DATA_GATEWAY_PATH || '/v1/market-data'
export function gatewayPath() {
  if (!/^\/(?!\/)[a-zA-Z0-9/_-]+$/.test(gateway)) throw new Error('Invalid market data gateway path')
  return gateway.replace(/\/$/, '')
}

export async function loadSaudiStocks(request: AuthenticatedRequest, signal: AbortSignal) {
  const params = new URLSearchParams({ market: Market.Saudi, symbols: SAUDI_SYMBOLS.join(',') })
  return parseSaudiStocks(await request(`/v1/market/quotes/batch?${params}`, { signal }))
}

export async function loadInstruments(request: AuthenticatedRequest, signal: AbortSignal, symbols: readonly string[] = US_SYMBOLS) {
  const instruments = parseInstruments(await request(`${gatewayPath()}/instruments/resolve`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ market: Market.US, symbols }), signal,
  }))
  if (instruments.length !== symbols.length || new Set(instruments.map((item) => item.symbol)).size !== symbols.length ||
    new Set(instruments.map((item) => item.id)).size !== symbols.length ||
    instruments.some((item) => !symbols.includes(item.symbol))) throw new Error('Unable to resolve US instruments')
  return instruments
}

export async function loadSnapshots(request: AuthenticatedRequest, instruments: Instrument[], signal: AbortSignal) {
  const data = await request(`${gatewayPath()}/snapshots`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ instrumentIds: instruments.map((item) => item.id) }), signal,
  })
  if (!Array.isArray(data)) throw new Error('Invalid market snapshot response')
  const quotes = data.map((item) => parseLiveQuote(item, 'snapshot'))
  const ids = new Set(instruments.map((item) => item.id))
  if (quotes.some((quote) => !ids.has(quote.instrumentId)) ||
    new Set(quotes.map((quote) => quote.instrumentId)).size !== quotes.length) throw new Error('Invalid snapshot identity')
  return quotes
}

export async function createStreamTicket(request: AuthenticatedRequest, signal: AbortSignal) {
  const data = await request(`${gatewayPath()}/stream-sessions`, { method: 'POST', signal })
  if (!data || typeof data !== 'object' || !('ticket' in data) || typeof data.ticket !== 'string' || !data.ticket) {
    throw new Error('Invalid stream ticket')
  }
  return data.ticket
}

export function marketStreamUrl() {
  const base = import.meta.env.VITE_BASE_URL || '/api'
  if (!/^\/(?!\/)[a-zA-Z0-9/_-]*$/.test(base)) throw new Error('Invalid API base path')
  const url = new URL(`${base.replace(/\/$/, '')}${gatewayPath()}/stream`, window.location.origin)
  if (url.protocol !== 'https:' && url.hostname !== 'localhost' && url.hostname !== '127.0.0.1') {
    throw new Error('Market stream requires HTTPS')
  }
  url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:'
  return url
}

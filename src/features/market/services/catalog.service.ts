import { ENDPOINTS } from '../../../constants/endpoints'
import type { AuthenticatedRequest } from '../types/market.types'
import type { Language } from '../../../locales/translations'
import {
  parseFundHistory,
  parseMutualFundDetails,
  parseMutualFunds,
  parseTradingBotDetails,
  parseTradingBots,
} from '../utils/catalog.validation'
import type { FundHistory, MutualFundDetails, TradingBotDetails } from '../types/catalog.types'

function withLanguage(path: string, language: Language): string {
  return `${path}${path.includes('?') ? '&' : '?'}lang=${language}`
}

export async function loadMutualFunds(request: AuthenticatedRequest, signal: AbortSignal) {
  return parseMutualFunds(await request(ENDPOINTS.funds.list, { signal }))
}

export async function loadMutualFundDetails(
  request: AuthenticatedRequest,
  symbol: string,
  signal: AbortSignal,
): Promise<MutualFundDetails> {
  return parseMutualFundDetails(await request(ENDPOINTS.funds.details(symbol), { signal }), symbol)
}

export async function loadMutualFundHistory(
  request: AuthenticatedRequest,
  symbol: string,
  signal: AbortSignal,
): Promise<FundHistory> {
  return parseFundHistory(await request(ENDPOINTS.funds.history(symbol), { signal }), symbol)
}

export async function loadTradingBots(
  request: AuthenticatedRequest,
  language: Language,
  signal: AbortSignal,
) {
  return parseTradingBots(await request(withLanguage(ENDPOINTS.bots.list, language), { signal }))
}

export async function loadTradingBotDetails(
  request: AuthenticatedRequest,
  id: string,
  language: Language,
  signal: AbortSignal,
): Promise<TradingBotDetails> {
  return parseTradingBotDetails(
    await request(withLanguage(ENDPOINTS.bots.details(id), language), { signal }),
    id,
  )
}

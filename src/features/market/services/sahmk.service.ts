import { ENDPOINTS } from '@/constants/endpoints'
import { isRecord, isTimestamp } from '@/lib/validation'
import type { AuthenticatedRequest } from '../types/market.types'
import type { CompanyDetails } from '../types/stock-details.types'
import { optionalNumber, optionalText } from '../utils/stockDetails.validation'

export async function loadSaudiCompany(
  request: AuthenticatedRequest,
  symbol: string,
  signal?: AbortSignal,
): Promise<CompanyDetails> {
  const [quote, company] = await Promise.all([
    request(ENDPOINTS.sahmk.quote(symbol), { signal }),
    request(ENDPOINTS.sahmk.company(symbol), { signal }),
  ])
  if (
    !isRecord(quote) ||
    !isRecord(company) ||
    quote.symbol !== symbol ||
    company.symbol !== symbol ||
    (quote.is_delayed != null && typeof quote.is_delayed !== 'boolean') ||
    (quote.updated_at != null && !isTimestamp(quote.updated_at)) ||
    (company.currency != null && company.currency !== 'SAR')
  )
    throw new Error('Invalid Sahmk stock response')
  const price = optionalNumber(quote.price)
  if (price !== undefined && price <= 0) throw new Error('Invalid Sahmk price')
  return {
    name:
      optionalText(company.name_en) ?? optionalText(quote.name_en) ?? optionalText(company.name),
    nameAr: optionalText(company.name) ?? optionalText(quote.name),
    sector: optionalText(company.sector_name),
    sectorAr: optionalText(company.sector_name_ar),
    description: optionalText(company.description),
    price,
    previousClose: optionalNumber(quote.previous_close),
    changePercent: optionalNumber(quote.change_percent),
    dayOpen: optionalNumber(quote.open),
    dayHigh: optionalNumber(quote.high),
    dayLow: optionalNumber(quote.low),
    volume: optionalNumber(quote.volume),
    bid: optionalNumber(quote.bid),
    ask: optionalNumber(quote.ask),
    isMock: false,
    isDelayed: typeof quote.is_delayed === 'boolean' ? quote.is_delayed : undefined,
    priceAsOf: optionalText(quote.updated_at),
  }
}

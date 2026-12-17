import { useLanguage } from '../../../locales/LanguageContext'
import { useQueries } from '@tanstack/react-query'
import { useAuth } from '../../auth/AuthContext'
import { MARKET_QUERY_STALE_MS, marketQueryKeys } from '../constants/query.constants'
import { loadCompanyDetails } from '../services/stock-details.service'
import { statusLabels } from '../constants/feed-status'
import { Market } from '../types/market.types'
import type { MarketListRow } from '../types/market.types'
import { iexDailyValue, quoteStatus } from '../utils/market.utils'
import { useMarketStocks } from './useMarketStocks'

export function useMarketRows(market: Market) {
  const { t, language } = useLanguage()
  const { authorizedRequest } = useAuth()
  const { saudiStocks, instruments, quotes, modes, connection, now, ...state } =
    useMarketStocks(market)
  const fundamentals = useQueries({
    queries: (market === Market.US ? instruments : []).map(({ symbol }) => ({
      queryKey: marketQueryKeys.company(Market.US, symbol),
      queryFn: ({ signal }: { signal: AbortSignal }) =>
        loadCompanyDetails(authorizedRequest, Market.US, symbol, signal),
      staleTime: MARKET_QUERY_STALE_MS.company,
    })),
  })
  const rows: MarketListRow[] =
    market === Market.Saudi
      ? saudiStocks.map(
          ({
            symbol,
            name,
            nameAr,
            price,
            isMock,
            changePercent,
            volume,
            value,
            sector,
            sectorAr,
          }) => ({
            symbol,
            name: language === 'ar' ? nameAr : name,
            price,
            status: t(isMock ? 'marketFeed.illustrative' : 'marketFeed.snapshot'),
            changePercent,
            volume,
            value,
            sector,
            sectorAr,
          }),
        )
      : instruments.map(({ id, symbol, name }, index) => {
          const quote = quotes[id]
          const status = quoteStatus(quote, modes[id] ?? 'snapshot', connection, now)
          const price = quote?.price?.value
          const previousClose = quote?.previousClose?.value
          const changePercent =
            price !== undefined && previousClose !== undefined
              ? ((price - previousClose) / previousClose) * 100
              : undefined
          return {
            symbol,
            name,
            price,
            status: t(statusLabels[status]),
            volume: iexDailyValue(quote, quote?.volume),
            value: iexDailyValue(quote, quote?.tradedValue),
            sector: fundamentals[index]?.data?.sector,
            changePercent:
              changePercent !== undefined && Number.isFinite(changePercent)
                ? changePercent
                : undefined,
          }
        })
  const retrySectors = () => {
    for (const query of fundamentals) if (query.isError) void query.refetch()
  }
  return {
    ...state,
    connection,
    rows,
    sectorError: fundamentals.some(({ isError }) => isError),
    sectorLoading: fundamentals.some(({ isPending }) => isPending),
    retrySectors,
  }
}

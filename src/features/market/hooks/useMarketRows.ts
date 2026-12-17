import { useLanguage } from '../../../locales/LanguageContext'
import { statusLabels } from '../constants/feed-status'
import { Market } from '../types/market.types'
import type { MarketListRow } from '../types/market.types'
import { iexDailyValue, quoteStatus } from '../utils/market.utils'
import { useMarketStocks } from './useMarketStocks'

export function useMarketRows(market: Market) {
  const { t, language } = useLanguage()
  const { saudiStocks, instruments, quotes, modes, connection, now, ...state } =
    useMarketStocks(market)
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
      : instruments.map(({ id, symbol, name }) => {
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
            changePercent:
              changePercent !== undefined && Number.isFinite(changePercent)
                ? changePercent
                : undefined,
          }
        })
  return {
    ...state,
    connection,
    instruments,
    rows,
  }
}

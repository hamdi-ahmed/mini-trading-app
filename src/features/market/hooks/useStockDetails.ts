import { useQuery } from '@tanstack/react-query'
import { useAuth } from '../../auth/AuthContext'
import { MARKET_QUERY_STALE_MS, marketQueryKeys } from '../constants/query.constants'
import {
  loadCompanyDetails,
  loadStockHistory,
  loadStockTrades,
} from '../services/stock-details.service'
import type { ChartPeriod } from '../types/chart.types'
import { Market } from '../types/market.types'

export function useStockDetails(market: Market, symbol: string, period: ChartPeriod) {
  const { authorizedRequest } = useAuth()
  const company = useQuery({
    queryKey: marketQueryKeys.company(market, symbol),
    queryFn: () => loadCompanyDetails(authorizedRequest, market, symbol),
    staleTime: MARKET_QUERY_STALE_MS.company,
  })
  const history = useQuery({
    queryKey: marketQueryKeys.history(market, symbol, period),
    queryFn: () => loadStockHistory(authorizedRequest, market, symbol, period),
    staleTime: MARKET_QUERY_STALE_MS.history,
  })
  const trades = useQuery({
    queryKey: marketQueryKeys.trades(market, symbol),
    queryFn: () => loadStockTrades(authorizedRequest, market, symbol),
    staleTime: MARKET_QUERY_STALE_MS.trades,
  })
  return { company, history, trades }
}

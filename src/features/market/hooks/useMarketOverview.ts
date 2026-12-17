import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useAuth } from '../../auth/AuthContext'
import { MARKET_QUERY_STALE_MS, marketQueryKeys } from '../constants/query.constants'
import { loadMarketChart } from '../services/overview.service'
import { useMarketNews } from './useMarketNews'
import { ChartPeriod } from '../types/chart.types'
import type { Market } from '../types/market.types'

export function useMarketOverview(market: Market) {
  const { authorizedRequest } = useAuth()
  const [period, setPeriod] = useState<ChartPeriod>(ChartPeriod.Month)
  const chart = useQuery({
    queryKey: marketQueryKeys.chart(market, period),
    queryFn: ({ signal }) => loadMarketChart(authorizedRequest, market, period, signal),
    staleTime: MARKET_QUERY_STALE_MS.history,
  })
  const news = useMarketNews(market)

  return { chart, news, period, setPeriod }
}

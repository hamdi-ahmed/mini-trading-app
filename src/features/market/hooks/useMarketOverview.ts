import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useLanguage } from '../../../locales/LanguageContext'
import { useAuth } from '../../auth/AuthContext'
import { MARKET_QUERY_STALE_MS, marketQueryKeys } from '../constants/query.constants'
import { loadMarketChart, loadMarketNews } from '../services/overview.service'
import { ChartPeriod } from '../types/chart.types'
import type { Market } from '../types/market.types'

export function useMarketOverview(market: Market) {
  const { authorizedRequest } = useAuth()
  const { language } = useLanguage()
  const [period, setPeriod] = useState<ChartPeriod>(ChartPeriod.Month)
  const chart = useQuery({
    queryKey: marketQueryKeys.chart(market, period),
    queryFn: ({ signal }) => loadMarketChart(authorizedRequest, market, period, signal),
    staleTime: MARKET_QUERY_STALE_MS.history,
  })
  const news = useQuery({
    queryKey: marketQueryKeys.news(market, language),
    queryFn: ({ signal }) => loadMarketNews(authorizedRequest, market, language, signal),
    staleTime: MARKET_QUERY_STALE_MS.news,
  })

  return { chart, news, period, setPeriod }
}

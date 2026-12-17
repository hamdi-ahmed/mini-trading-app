import { useQuery } from '@tanstack/react-query'
import { useAuth } from '@/features/auth/AuthContext'
import { useLanguage } from '@/locales/LanguageContext'
import { MARKET_QUERY_STALE_MS, marketQueryKeys } from '../constants/query.constants'
import { loadMarketNews } from '../services/news.service'
import type { NewsMarket } from '../types/news.types'

export function useMarketNews(market: NewsMarket) {
  const { authorizedRequest } = useAuth()
  const { language } = useLanguage()
  return useQuery({
    queryKey: marketQueryKeys.news(market, language),
    queryFn: ({ signal }) => loadMarketNews(authorizedRequest, market, language, signal),
    staleTime: MARKET_QUERY_STALE_MS.news,
  })
}

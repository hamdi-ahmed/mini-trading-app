import { useQuery } from '@tanstack/react-query'
import { useLanguage } from '../../../locales/LanguageContext'
import { useAuth } from '../../auth/AuthContext'
import { MARKET_QUERY_STALE_MS, marketQueryKeys } from '../constants/query.constants'
import { loadNewsDetails } from '../services/news.service'

export function useNewsDetails(id: string) {
  const { language } = useLanguage()
  const { authorizedRequest } = useAuth()
  return useQuery({
    queryKey: marketQueryKeys.article(id, language),
    queryFn: () => loadNewsDetails(authorizedRequest, id, language),
    staleTime: MARKET_QUERY_STALE_MS.news,
  })
}

import { useQuery } from '@tanstack/react-query'
import { useLanguage } from '../../../locales/LanguageContext'
import { useAuth } from '../../auth/AuthContext'
import { MARKET_QUERY_STALE_MS, marketQueryKeys } from '../constants/query.constants'
import { loadNewsDetails } from '../services/overview.service'

export function useNewsDetails(id: string) {
  const { language } = useLanguage()
  const { authorizedRequest } = useAuth()
  return useQuery({
    queryKey: marketQueryKeys.article(id, language),
    queryFn: ({ signal }) => loadNewsDetails(authorizedRequest, id, language, signal),
    staleTime: MARKET_QUERY_STALE_MS.news,
  })
}

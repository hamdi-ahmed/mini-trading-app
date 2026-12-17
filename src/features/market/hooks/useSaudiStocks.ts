import { useQuery } from '@tanstack/react-query'
import { useAuth } from '@/features/auth/AuthContext'
import { MARKET_QUERY_STALE_MS, marketQueryKeys } from '../constants/query.constants'
import { loadSaudiStocks } from '../services/market.service'

export function useSaudiStocks(enabled = true) {
  const { authorizedRequest } = useAuth()
  return useQuery({
    queryKey: marketQueryKeys.saudiStocks(),
    queryFn: ({ signal }) => loadSaudiStocks(authorizedRequest, signal),
    staleTime: MARKET_QUERY_STALE_MS.saudiStocks,
    enabled,
  })
}

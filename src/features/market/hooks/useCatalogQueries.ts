import { useQueries, useQuery } from '@tanstack/react-query'
import { catalogQueryKeys } from '../../../constants/queriesKeys'
import { useAuth } from '../../auth/AuthContext'
import { useLanguage } from '../../../locales/LanguageContext'
import {
  loadMutualFundDetails,
  loadMutualFundHistory,
  loadMutualFunds,
  loadTradingBotDetails,
  loadTradingBots,
} from '../services/catalog.service'
import type { TradingBot } from '../types/catalog.types'

const CATALOG_STALE_TIME = 5 * 60_000

function useCatalogScope() {
  const { authorizedRequest } = useAuth()
  const { language } = useLanguage()
  return { authorizedRequest, language }
}

export function useFundsCatalog(enabled = true) {
  const { authorizedRequest } = useCatalogScope()
  return useQuery({
    queryKey: catalogQueryKeys.funds(),
    queryFn: ({ signal }) => loadMutualFunds(authorizedRequest, signal),
    enabled,
    staleTime: CATALOG_STALE_TIME,
  })
}

export function useFundCatalogDetails(symbol: string) {
  const { authorizedRequest } = useCatalogScope()
  return useQuery({
    queryKey: catalogQueryKeys.fund(symbol),
    queryFn: ({ signal }) => loadMutualFundDetails(authorizedRequest, symbol, signal),
    enabled: Boolean(symbol),
    staleTime: CATALOG_STALE_TIME,
  })
}

export function useFundCatalogHistory(symbol: string) {
  const { authorizedRequest } = useCatalogScope()
  return useQuery({
    queryKey: catalogQueryKeys.fundHistory(symbol),
    queryFn: ({ signal }) => loadMutualFundHistory(authorizedRequest, symbol, signal),
    enabled: Boolean(symbol),
    staleTime: CATALOG_STALE_TIME,
  })
}

export function useBotsCatalog(enabled = true) {
  const { authorizedRequest, language } = useCatalogScope()
  return useQuery({
    queryKey: catalogQueryKeys.bots(language),
    queryFn: ({ signal }) => loadTradingBots(authorizedRequest, language, signal),
    enabled,
    staleTime: CATALOG_STALE_TIME,
  })
}

export function useBotsCatalogDetails(bots: TradingBot[]) {
  const { authorizedRequest, language } = useCatalogScope()
  return useQueries({
    queries: bots.map((bot) => ({
      queryKey: catalogQueryKeys.bot(bot.id, language),
      queryFn: ({ signal }: { signal: AbortSignal }) =>
        loadTradingBotDetails(authorizedRequest, bot.id, language, signal),
      staleTime: CATALOG_STALE_TIME,
    })),
  })
}

export function useBotCatalogDetails(id: string) {
  const { authorizedRequest, language } = useCatalogScope()
  return useQuery({
    queryKey: catalogQueryKeys.bot(id, language),
    queryFn: ({ signal }) => loadTradingBotDetails(authorizedRequest, id, language, signal),
    enabled: Boolean(id),
    staleTime: CATALOG_STALE_TIME,
  })
}

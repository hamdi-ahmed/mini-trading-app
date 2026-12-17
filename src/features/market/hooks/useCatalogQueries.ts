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
    queryFn: () => loadMutualFunds(authorizedRequest),
    enabled,
    staleTime: CATALOG_STALE_TIME,
  })
}

export function useFundCatalogDetails(symbol: string) {
  const { authorizedRequest } = useCatalogScope()
  return useQuery({
    queryKey: catalogQueryKeys.fund(symbol),
    queryFn: () => loadMutualFundDetails(authorizedRequest, symbol),
    enabled: Boolean(symbol),
    staleTime: CATALOG_STALE_TIME,
  })
}

export function useFundCatalogHistory(symbol: string) {
  const { authorizedRequest } = useCatalogScope()
  return useQuery({
    queryKey: catalogQueryKeys.fundHistory(symbol),
    queryFn: () => loadMutualFundHistory(authorizedRequest, symbol),
    enabled: Boolean(symbol),
    staleTime: CATALOG_STALE_TIME,
  })
}

export function useBotsCatalog(enabled = true) {
  const { authorizedRequest, language } = useCatalogScope()
  return useQuery({
    queryKey: catalogQueryKeys.bots(language),
    queryFn: () => loadTradingBots(authorizedRequest, language),
    enabled,
    staleTime: CATALOG_STALE_TIME,
  })
}

export function useBotsCatalogDetails(bots: TradingBot[]) {
  const { authorizedRequest, language } = useCatalogScope()
  return useQueries({
    queries: bots.map((bot) => ({
      queryKey: catalogQueryKeys.bot(bot.id, language),
      queryFn: () => loadTradingBotDetails(authorizedRequest, bot.id, language),
      staleTime: CATALOG_STALE_TIME,
    })),
  })
}

export function useBotCatalogDetails(id: string) {
  const { authorizedRequest, language } = useCatalogScope()
  return useQuery({
    queryKey: catalogQueryKeys.bot(id, language),
    queryFn: () => loadTradingBotDetails(authorizedRequest, id, language),
    enabled: Boolean(id),
    staleTime: CATALOG_STALE_TIME,
  })
}

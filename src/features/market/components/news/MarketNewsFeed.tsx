import { useMarketNews } from '../../hooks/useMarketNews'
import type { NewsMarket } from '../../types/news.types'
import { resourceStatus } from '../../utils/resource.utils'
import { MarketNews } from './MarketNews'

export function MarketNewsFeed({ market }: { market: NewsMarket }) {
  const news = useMarketNews(market)
  return (
    <MarketNews
      articles={news.data ?? []}
      status={resourceStatus(news)}
      error={news.isError}
      onRetry={() => void news.refetch()}
    />
  )
}

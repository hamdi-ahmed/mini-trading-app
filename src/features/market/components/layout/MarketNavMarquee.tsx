import { ResourceState } from '@/components/shared/ResourceState'
import { useLanguage } from '@/locales/LanguageContext'
import { useSaudiStocks } from '../../hooks/useSaudiStocks'
import { NavMarquee } from './NavMarquee'

export function MarketNavMarquee() {
  const { t } = useLanguage()
  const { data, isPending, isError, refetch } = useSaudiStocks()
  return (
    <div className="market-nav-marquee">
      <ResourceState
        className="nav-marquee-state"
        loading={isPending}
        error={isError}
        hasData={Boolean(data?.length)}
        loadingMessage={t('stocks.marketLoading')}
        errorMessage={t('stocks.marketUnavailable')}
        onRetry={() => void refetch()}
      />
      {data && <NavMarquee rows={data} />}
    </div>
  )
}

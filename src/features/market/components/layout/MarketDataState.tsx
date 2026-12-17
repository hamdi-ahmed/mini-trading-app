import { AppButton } from '@/components/shared/AppButton'
import { ResourceState } from '@/components/shared/ResourceState'
import { useLanguage } from '@/locales/LanguageContext'
import { Market } from '../../types/market.types'
import type { FeedConnection } from '../../types/market.types'

interface MarketDataStateProps {
  market: Market
  loading: boolean
  error: 'unavailable' | 'entitlement' | null
  refreshError: boolean
  snapshotError: boolean
  connection: FeedConnection
  onRetry: () => void
}

export function MarketDataState({
  market,
  loading,
  error,
  refreshError,
  snapshotError,
  connection,
  onRetry,
}: MarketDataStateProps) {
  const { t } = useLanguage()
  const ready = !loading && !error
  return (
    <section className="market-data-state" aria-label={t('marketDataStatus')}>
      <p className="overview-source">{t(market === Market.Saudi ? 'saudiSource' : 'iexSource')}</p>
      <ResourceState
        className="market-message"
        loading={loading}
        error={Boolean(error)}
        hasData={ready}
        loadingMessage={t('marketLoading')}
        errorMessage={t(error === 'entitlement' ? 'liveRequirements' : 'marketUnavailable')}
        onRetry={onRetry}
      />
      {refreshError && (
        <div className="market-warning" role="alert">
          {t('marketRefreshError')}{' '}
          <AppButton className="text-link" onClick={onRetry}>
            {t('retry')}
          </AppButton>
        </div>
      )}
      {ready && market === Market.US && snapshotError && (
        <p className="market-warning" role="status">
          {t('snapshotError')}
        </p>
      )}
      {ready && market === Market.US && connection === 'unavailable' && (
        <div className="market-warning" role="alert">
          {t('streamUnavailable')}{' '}
          <AppButton className="text-link" onClick={onRetry}>
            {t('retry')}
          </AppButton>
        </div>
      )}
    </section>
  )
}

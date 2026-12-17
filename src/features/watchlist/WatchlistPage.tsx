import { AppIcon } from '../../components/shared/AppIcon'
import { EmptyState } from '../../components/shared/EmptyState'
import { useLanguage } from '../../locales/LanguageContext'

export function WatchlistPage() {
  const { t } = useLanguage()
  return (
    <div className="page-content">
      <header>
        <p className="eyebrow">{t('stocks.yourMarket')}</p>
        <h1 className="page-title">{t('shared.watchlist')}</h1>
        <p className="page-description">{t('watchlist.description')}</p>
      </header>
      <EmptyState
        className="empty-card"
        titleId="watchlist-status"
        title={t('watchlist.comingSoon')}
        description={t('watchlist.pending')}
        icon={
          <span className="card-icon">
            <AppIcon name="star" size={24} />
          </span>
        }
      />
    </div>
  )
}

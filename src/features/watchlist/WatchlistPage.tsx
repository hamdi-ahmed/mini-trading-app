import { Star } from 'lucide-react'
import { EmptyState } from '../../components/shared/EmptyState'
import { useLanguage } from '../../locales/LanguageContext'

export function WatchlistPage() {
  const { t } = useLanguage()
  return (
    <div className="page-content">
      <header>
        <p className="eyebrow">{t('yourMarket')}</p>
        <h1 className="page-title">{t('watchlist')}</h1>
        <p className="page-description">{t('watchlistDescription')}</p>
      </header>
      <EmptyState className="empty-card" titleId="watchlist-status" title={t('watchlistComingSoon')}
        description={t('watchlistPending')} icon={<span className="card-icon"><Star aria-hidden="true" size={24} /></span>} />
    </div>
  )
}

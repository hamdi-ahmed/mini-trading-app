import { Star } from 'lucide-react'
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
      <section aria-labelledby="watchlist-status" className="empty-card">
        <span className="card-icon"><Star aria-hidden="true" size={24} /></span>
        <h2 id="watchlist-status">{t('watchlistComingSoon')}</h2>
        <p>{t('watchlistPending')}</p>
      </section>
    </div>
  )
}

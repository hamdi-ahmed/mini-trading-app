import { Link, useParams } from 'react-router'
import { useLanguage } from '../../locales/LanguageContext'

export function StockDetailsPlaceholder() {
  const { symbol, market } = useParams()
  const { t } = useLanguage()
  return (
    <section className="page-content">
      <p className="eyebrow">{market === 'US' ? t('internationalMarket') : t('saudiMarket')}</p>
      <h1 className="page-title"><bdi>{symbol}</bdi></h1>
      <div className="empty-card"><h2>{t('detailsComingSoon')}</h2><p>{t('detailsPlaceholder')}</p>
        <Link className="text-link" to={`/?market=${market === 'US' ? 'US' : 'SA'}`}>{t('returnToMarket')}</Link>
      </div>
    </section>
  )
}

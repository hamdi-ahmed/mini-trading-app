import { Link } from 'react-router'
import { routes } from '../constants/routes'
import { useLanguage } from '../locales/LanguageContext'

export function NotFoundPage() {
  const { t } = useLanguage()
  return (
    <section className="page-content">
      <p className="eyebrow">{t('pageNotFound')}</p>
      <h1 className="page-title">{t('pageNotFoundTitle')}</h1>
      <p className="page-description">{t('pageNotFoundDescription')}</p>
      <Link className="text-link mt-6 inline-block" to={routes.market}>
        {t('returnToMarket')}
      </Link>
    </section>
  )
}

import { Link } from 'react-router'
import { routes } from '../../constants/routes'
import { useLanguage } from '../../locales/LanguageContext'

export function Brand() {
  const { t } = useLanguage()

  return (
    <Link className="brand" to={routes.market} aria-label={t('shared.brand')}>
      <svg aria-hidden="true" className="brand-icon" viewBox="0 0 40 40" fill="none">
        <rect width="40" height="40" rx="12" fill="currentColor" />
        <path
          d="M8 27.5h24M9 22l6-6 5 4 9-10"
          stroke="white"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="29" cy="10" r="2" fill="#78E6BB" />
      </svg>
      <span>{t('shared.brand')}</span>
    </Link>
  )
}

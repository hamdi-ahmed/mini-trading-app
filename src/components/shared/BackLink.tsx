import { Link } from 'react-router'
import { useLanguage } from '../../locales/LanguageContext'
import { AppIcon } from './AppIcon'

export function BackLink({ to, title }: { to: string; title: string }) {
  const { language } = useLanguage()
  return (
    <Link className="back-link" title={title} to={to}>
      <span>
        <AppIcon name={language === 'ar' ? 'forward' : 'back'} size={18} />
      </span>
      {title}
    </Link>
  )
}

import { Navigate, Outlet, useLocation } from 'react-router'
import { routes } from '../../../constants/routes'
import { AppButton } from '../../../components/shared/AppButton'
import { useLanguage } from '../../../locales/LanguageContext'
import { useAuth } from '../AuthContext'

export function RequireAuth() {
  const { status, retry } = useAuth()
  const { t } = useLanguage()
  const location = useLocation()

  if (status === 'loading')
    return (
      <main className="session-state" role="status">
        {t('sessionLoading')}
      </main>
    )
  if (status === 'unavailable') {
    return (
      <main className="session-state">
        <p role="alert">{t('sessionUnavailable')}</p>
        <AppButton className="primary-button" onClick={retry} type="button">
          {t('retry')}
        </AppButton>
      </main>
    )
  }
  if (status === 'anonymous')
    return (
      <Navigate
        replace
        state={{ from: location.pathname + location.search + location.hash }}
        to={routes.login}
      />
    )
  return <Outlet />
}

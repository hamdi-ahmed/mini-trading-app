import { useState } from 'react'
import type { FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router'
import { routes } from '../../../constants/routes'
import { Brand } from '../../../components/shared/Brand'
import { AppButton } from '../../../components/shared/AppButton'
import { PasswordInput } from '../../../components/shared/PasswordInput'
import { ApiError } from '../../../lib/api'
import { useLanguage } from '../../../locales/LanguageContext'
import { useAuth } from '../AuthContext'

export function LoginPage() {
  const { t, toggleLanguage } = useLanguage()
  const { status, message, signIn, retry } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<'credentials' | 'unavailable' | null>(null)
  const state: unknown = location.state
  const from =
    state &&
    typeof state === 'object' &&
    'from' in state &&
    typeof state.from === 'string' &&
    state.from.startsWith('/') &&
    !state.from.startsWith('//')
      ? state.from
      : routes.market

  if (status === 'loading')
    return (
      <main className="session-state" role="status">
        {t('auth.sessionLoading')}
      </main>
    )
  if (status === 'unavailable') {
    return (
      <main className="session-state">
        <p role="alert">{t('auth.sessionUnavailable')}</p>
        <AppButton className="primary-button" onClick={retry} type="button">
          {t('shared.retry')}
        </AppButton>
      </main>
    )
  }
  if (status === 'authenticated') return <Navigate replace to={from} />

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (pending) return
    setPending(true)
    setError(null)
    try {
      await signIn(email.trim(), password)
      navigate(from, { replace: true })
    } catch (caught) {
      setError(caught instanceof ApiError && caught.status === 401 ? 'credentials' : 'unavailable')
    } finally {
      setPending(false)
    }
  }

  const notice =
    error === 'credentials'
      ? t('auth.invalidCredentials')
      : error === 'unavailable'
        ? t('auth.loginUnavailable')
        : message === 'expired'
          ? t('auth.sessionExpired')
          : message === 'invalidSession'
            ? t('auth.invalidSession')
            : message === 'signOutUnconfirmed'
              ? t('auth.signOutUnconfirmed')
              : null

  return (
    <main className="login-page">
      <section className="login-hero">
        <Brand />
        <div>
          <p className="login-hero-label">{t('stocks.marketOverview')}</p>
          <h1>{t('auth.loginHero')}</h1>
          <p>{t('auth.loginHeroDescription')}</p>
        </div>
        <svg
          aria-hidden="true"
          className="login-chart"
          viewBox="0 0 700 240"
          fill="none"
          preserveAspectRatio="none"
        >
          <path
            d="M0 200L80 175L150 188L230 120L300 145L375 70L455 96L520 48L590 70L700 10"
            stroke="currentColor"
            strokeWidth="3"
          />
        </svg>
      </section>
      <section className="login-content">
        <AppButton
          aria-label={t('shared.switchLanguage')}
          className="language-button login-language"
          onClick={toggleLanguage}
          type="button"
        >
          {t('shared.languageLabel')}
        </AppButton>
        <div className="login-card">
          <div className="login-mobile-brand">
            <Brand />
          </div>
          <h2>{t('auth.signIn')}</h2>
          <p className="login-description">{t('auth.signInDescription')}</p>
          <form className="login-form" onSubmit={handleSubmit}>
            <label htmlFor="email">{t('auth.email')}</label>
            <input
              autoComplete="username"
              id="email"
              onChange={(event) => setEmail(event.target.value)}
              required
              type="email"
              value={email}
            />
            <label htmlFor="password">{t('auth.password')}</label>
            <PasswordInput
              autoComplete="current-password"
              id="password"
              onChange={(event) => setPassword(event.target.value)}
              required
              value={password}
            />
            {notice && (
              <p className="form-message" role="alert">
                {notice}
              </p>
            )}
            <AppButton className="primary-button" disabled={pending} type="submit">
              {pending ? t('auth.signingIn') : t('auth.signIn')}
            </AppButton>
          </form>
        </div>
      </section>
    </main>
  )
}

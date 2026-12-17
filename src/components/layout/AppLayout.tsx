import { useState } from 'react'
import { MarketNavMarquee } from '../../features/market/components/layout/MarketNavMarquee'
import { NavLink, Outlet } from 'react-router'
import { useAuth } from '../../features/auth/AuthContext'
import { useLanguage } from '../../locales/LanguageContext'
import { AppButton } from '../shared/AppButton'
import { AppIcon } from '../shared/AppIcon'
import { Brand } from '../shared/Brand'
import { navigationItems, quickActions } from './navigation.constants'

export function AppLayout() {
  const { t, toggleLanguage } = useLanguage()
  const { signOut } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const [signOutError, setSignOutError] = useState(false)

  const handleSignOut = async () => {
    setSigningOut(true)
    setSignOutError(false)
    try {
      await signOut()
    } catch {
      setSignOutError(true)
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        {t('shared.skipToContent')}
      </a>
      <header className="app-header">
        <div className="header-start">
          <Brand />
          <AppButton
            aria-controls="mobile-navigation"
            aria-expanded={menuOpen}
            aria-label={t('shared.navigationMenu')}
            className="icon-button mobile-menu-toggle"
            onClick={() => setMenuOpen((open) => !open)}
            type="button"
          >
            <AppIcon name={menuOpen ? 'close' : 'menu'} size={19} />
          </AppButton>
          <nav aria-label={t('shared.mainNavigation')} className="desktop-navigation">
            {navigationItems.map(({ label, to }) =>
              to ? (
                <NavLink className="top-link" end key={label} to={to}>
                  {t(label)}
                </NavLink>
              ) : (
                <AppButton
                  className="top-link"
                  disabled
                  key={label}
                  title={t('shared.unavailable')}
                  type="button"
                >
                  {t(label)}
                </AppButton>
              ),
            )}
          </nav>
        </div>
        <div className="header-actions">
          <AppButton
            aria-label={`${t('shared.search')}: ${t('shared.unavailable')}`}
            className="search-placeholder"
            disabled
            title={t('shared.unavailable')}
            type="button"
          >
            <AppIcon name="search" size={17} />
            <span>{t('shared.search')}</span>
          </AppButton>
          <AppButton
            aria-label={t('shared.switchLanguage')}
            className="language-button"
            onClick={toggleLanguage}
            type="button"
          >
            {t('shared.languageLabel')}
          </AppButton>
          <AppButton
            aria-label={`${t('shared.notifications')}: ${t('shared.unavailable')}`}
            className="icon-button notification-button"
            disabled
            title={t('shared.unavailable')}
            type="button"
          >
            <AppIcon name="bell" size={19} />
          </AppButton>
          <AppButton
            aria-label={`${t('shared.profile')}: ${t('shared.unavailable')}`}
            className="icon-button profile-button"
            disabled
            title={t('shared.unavailable')}
            type="button"
          >
            <AppIcon name="user" size={19} />
          </AppButton>
          <AppButton
            className="sign-out-button"
            disabled={signingOut}
            onClick={handleSignOut}
            type="button"
          >
            {t('auth.signOut')}
          </AppButton>
        </div>
        <nav
          aria-label={t('shared.mainNavigation')}
          className="mobile-navigation"
          hidden={!menuOpen}
          id="mobile-navigation"
        >
          {navigationItems.map(({ label, to }) =>
            to ? (
              <NavLink
                className="mobile-link"
                end
                key={label}
                onClick={() => setMenuOpen(false)}
                to={to}
              >
                {t(label)}
              </NavLink>
            ) : (
              <AppButton
                className="mobile-link"
                disabled
                key={label}
                title={t('shared.unavailable')}
                type="button"
              >
                {t(label)}
              </AppButton>
            ),
          )}
        </nav>
      </header>
      <MarketNavMarquee />
      <div className="app-body">
        {signOutError && (
          <p className="sign-out-error" role="alert">
            {t('auth.signOutError')}
          </p>
        )}
        <main id="main-content" tabIndex={-1}>
          <Outlet />
        </main>
        <aside aria-label={t('shared.quickActions')} className="quick-actions">
          {quickActions.map(({ label, icon, to }) =>
            to ? (
              <NavLink
                aria-label={t(label)}
                className="quick-action"
                key={label}
                onClick={() => setMenuOpen(false)}
                title={t(label)}
                to={to}
              >
                <AppIcon name={icon} />
                <span>{t(label)}</span>
              </NavLink>
            ) : (
              <AppButton
                aria-label={`${t(label)}: ${t('shared.unavailable')}`}
                className="quick-action"
                disabled
                key={label}
                title={t('shared.unavailable')}
                type="button"
              >
                <AppIcon name={icon} />
                <span>{t(label)}</span>
              </AppButton>
            ),
          )}
        </aside>
      </div>
    </div>
  )
}

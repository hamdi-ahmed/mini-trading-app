import { useLayoutEffect, useRef } from 'react'
import { AppButton } from '../shared/AppButton'
import { AppIcon } from '../shared/AppIcon'
import { useLanguage } from '@/locales/LanguageContext'
import { Watchlist } from '@/features/watchlist/components/Watchlist'
import { quickActions } from './navigation.constants'
import { useSideMenu } from './SideMenuContext'

export function SideMenu({ onNavigate }: { onNavigate: () => void }) {
  const { t } = useLanguage()
  const { isOpen, request, openWatchlist, closeWatchlist } = useSideMenu()
  const panelRef = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (!isOpen) return
    const previousFocus = document.activeElement
    panelRef.current?.focus({ preventScroll: true })
    return () => {
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected)
        previousFocus.focus({ preventScroll: true })
    }
  }, [isOpen])
  return (
    <aside
      className={`side-menu${isOpen ? ' side-menu--open' : ''}`}
      aria-label={t('shared.quickActions')}
    >
      {isOpen && (
        <div
          className="side-menu-panel"
          role="dialog"
          aria-label={t('watchlist.title')}
          tabIndex={-1}
          ref={panelRef}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              event.stopPropagation()
              closeWatchlist()
            }
          }}
        >
          <Watchlist request={request} onClose={closeWatchlist} />
        </div>
      )}
      <div className="quick-actions">
        {quickActions.map(({ label, icon, to }) => (
          <AppButton
            key={label}
            className="quick-action"
            type="button"
            disabled={!to}
            aria-label={to ? t(label) : `${t(label)}: ${t('shared.unavailable')}`}
            aria-pressed={to ? isOpen : undefined}
            aria-controls={to ? 'watchlist-panel-content' : undefined}
            onClick={
              to
                ? () => {
                    onNavigate()
                    if (isOpen) closeWatchlist()
                    else openWatchlist()
                  }
                : undefined
            }
          >
            <span className="quick-action-icon">
              <AppIcon name={icon} fill={to && isOpen ? 'currentColor' : 'none'} />
            </span>
            <span>{t(label)}</span>
          </AppButton>
        ))}
      </div>
    </aside>
  )
}

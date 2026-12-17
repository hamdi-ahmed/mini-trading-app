import { useState } from 'react'
import { AppButton } from '@/components/shared/AppButton'
import { AppIcon } from '@/components/shared/AppIcon'
import { EmptyState } from '@/components/shared/EmptyState'
import { useLanguage } from '@/locales/LanguageContext'
import type { SectorObservation } from '../../types/dashboard.types'
import { sectorPerformance } from '../../utils/dashboard.utils'
import { getLocale } from '../../utils/format.utils'
import './market-layout.css'

export function NavMarquee({ rows }: { rows: SectorObservation[] }) {
  const { t, language } = useLanguage()
  const [paused, setPaused] = useState(false)

  const sectors = sectorPerformance(rows)
  const percent = new Intl.NumberFormat(getLocale(language), {
    maximumFractionDigits: 2,
    signDisplay: 'exceptZero',
  })
  if (!sectors.length)
    return <EmptyState className="nav-marquee-state" title={t('stocks.metricUnavailable')} />

  return (
    <aside
      className={`nav-marquee${paused ? ' is-paused' : ''}`}
      aria-label={t('stocks.sectorTicker')}
      title={`${t('marketFeed.saudiSource')} ${t('stocks.sectorDescription')}`}
    >
      <div
        className="nav-marquee-viewport"
        role="group"
        aria-label={t('stocks.sectorTicker')}
        tabIndex={0}
      >
        <div className="nav-marquee-track">
          {[false, true].map((duplicate) => (
            <div
              className="nav-marquee-group"
              key={String(duplicate)}
              aria-hidden={duplicate || undefined}
            >
              {sectors.map(({ name, nameAr, changePercent }) => (
                <div className="nav-marquee-item" key={name}>
                  <span>{language === 'ar' ? (nameAr ?? name) : name}</span>
                  <bdi
                    className={
                      changePercent > 0
                        ? 'mover-positive'
                        : changePercent < 0
                          ? 'mover-negative'
                          : ''
                    }
                  >
                    <AppIcon
                      name={changePercent > 0 ? 'arrow' : changePercent < 0 ? 'arrowDown' : 'minus'}
                      size={13}
                    />
                    {percent.format(changePercent)}%
                  </bdi>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
      <AppButton
        className="nav-marquee-toggle icon-button"
        aria-label={t(paused ? 'stocks.resumeTicker' : 'stocks.pauseTicker')}
        onClick={() => setPaused((value) => !value)}
      >
        <AppIcon name={paused ? 'play' : 'pause'} size={15} />
      </AppButton>
    </aside>
  )
}

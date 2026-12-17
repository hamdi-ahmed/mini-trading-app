import { AutoMarquee } from '@/components/shared/AutoMarquee'
import { AppIcon } from '@/components/shared/AppIcon'
import { EmptyState } from '@/components/shared/EmptyState'
import { useLanguage } from '@/locales/LanguageContext'
import type { SectorObservation } from '../../types/dashboard.types'
import { sectorPerformance } from '../../utils/dashboard.utils'
import { getLocale } from '../../utils/format.utils'

export function NavMarquee({ rows }: { rows: SectorObservation[] }) {
  const { t, language } = useLanguage()
  const sectors = sectorPerformance(rows)
  const percent = new Intl.NumberFormat(getLocale(language), {
    maximumFractionDigits: 2,
    signDisplay: 'exceptZero',
  })
  if (!sectors.length)
    return <EmptyState className="nav-marquee-state" title={t('stocks.metricUnavailable')} />

  return (
    <AutoMarquee
      className="nav-marquee"
      label={t('stocks.sectorTicker')}
      title={`${t('marketFeed.saudiSource')} ${t('stocks.sectorDescription')}`}
    >
      {sectors.map(({ name, nameAr, changePercent }) => (
        <div className="nav-marquee-item" key={name}>
          <span>{language === 'ar' ? (nameAr ?? name) : name}</span>
          <bdi
            className={
              changePercent > 0 ? 'mover-positive' : changePercent < 0 ? 'mover-negative' : ''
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
    </AutoMarquee>
  )
}

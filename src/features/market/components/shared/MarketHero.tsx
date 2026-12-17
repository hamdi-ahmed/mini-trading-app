import { AppIcon } from '@/components/shared/AppIcon'
import { useLanguage } from '@/locales/LanguageContext'
import type { MarketListRow } from '@/features/market/types/market.types'
import { marketBreadth } from '@/features/market/utils/dashboard.utils'
import { getLocale } from '@/features/market/utils/format.utils'

export function MarketHero({ rows }: { rows: MarketListRow[] }) {
  const { t, language } = useLanguage()
  const { advancing, declining, unchanged, unavailable } = marketBreadth(rows)
  const number = new Intl.NumberFormat(getLocale(language))
  const total = advancing + declining + unchanged
  return (
    <section className="market-hero" aria-labelledby="market-pulse-title">
      <div>
        <p className="overview-kicker">
          <AppIcon name="trend" size={16} /> {t('stocks.marketPulse')}
        </p>
        <h2 id="market-pulse-title">{t('stocks.marketBreadth')}</h2>
        <p>{t('stocks.coverageNotice')}</p>
      </div>
      <dl className="breadth-metrics">
        <div>
          <dt>{t('stocks.advancing')}</dt>
          <dd className="mover-positive">{number.format(advancing)}</dd>
        </div>
        <div>
          <dt>{t('stocks.declining')}</dt>
          <dd className="mover-negative">{number.format(declining)}</dd>
        </div>
        <div>
          <dt>{t('stocks.unchanged')}</dt>
          <dd>{number.format(unchanged)}</dd>
        </div>
        <div>
          <dt>{t('stocks.awaitingData')}</dt>
          <dd>{number.format(unavailable)}</dd>
        </div>
      </dl>
      {total > 0 && (
        <div className="breadth-bar" aria-hidden="true">
          <span className="breadth-positive" style={{ width: `${(advancing / total) * 100}%` }} />
          <span className="breadth-neutral" style={{ width: `${(unchanged / total) * 100}%` }} />
          <span className="breadth-negative" style={{ width: `${(declining / total) * 100}%` }} />
        </div>
      )}
    </section>
  )
}

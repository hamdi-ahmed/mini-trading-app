import { Link } from 'react-router'
import { routePaths } from '@/constants/routes'
import { AppIcon } from '@/components/shared/AppIcon'
import { EmptyState } from '@/components/shared/EmptyState'
import { StockAvatar } from '@/components/shared/StockAvatar'
import { useLanguage } from '@/locales/LanguageContext'
import type { Market, MarketListRow } from '@/features/market/types/market.types'
import { rankMarketRows } from '@/features/market/utils/dashboard.utils'
import { getLocale, marketCurrencyFormatter } from '@/features/market/utils/format.utils'

export function MarketActivity({ market, rows }: { market: Market; rows: MarketListRow[] }) {
  const { t, language } = useLanguage()
  const number = new Intl.NumberFormat(getLocale(language), { maximumFractionDigits: 0 })
  const money = marketCurrencyFormatter(language, market)
  return (
    <div className="movers-grid">
      {(['value', 'volume'] as const).map((metric) => {
        const ranked = rankMarketRows(rows, metric)
        return (
          <section
            className="movers-card"
            key={metric}
            aria-label={t(metric === 'value' ? 'stocks.mostTraded' : 'stocks.highestVolume')}
          >
            <h2 className="panel-title">
              <AppIcon name={metric} />
              {t(metric === 'value' ? 'stocks.mostTraded' : 'stocks.highestVolume')}
            </h2>
            <p className="overview-source">
              {t(metric === 'value' ? 'stocks.tradedValueDescription' : 'stocks.volumeDescription')}
            </p>
            {!ranked.length ? (
              <EmptyState className="movers-empty" title={t('stocks.metricUnavailable')} />
            ) : (
              <ol>
                {ranked.map(({ symbol, name, value, volume, status }, index) => (
                  <li key={symbol}>
                    <Link to={routePaths.stockDetails(market, symbol)}>
                      <span className="mover-rank">{index + 1}</span>
                      <StockAvatar market={market} symbol={symbol} name={name} />
                      <span className="mover-name">
                        <strong>{name}</strong>
                        <small>
                          {symbol} · {status}
                        </small>
                      </span>
                      <span className="mover-value">
                        <bdi>
                          {metric === 'value' ? money.format(value!) : number.format(volume!)}
                        </bdi>
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
            )}
          </section>
        )
      })}
    </div>
  )
}

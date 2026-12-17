import { Link } from 'react-router'
import { routePaths } from '@/constants/routes'
import { EmptyState } from '@/components/shared/EmptyState'
import { StockAvatar } from '@/components/shared/StockAvatar'
import { useLanguage } from '@/locales/LanguageContext'
import type { Market, MarketListRow } from '@/features/market/types/market.types'
import { getLocale, marketCurrencyFormatter } from '@/features/market/utils/format.utils'

export function MarketMovers({ market, rows }: { market: Market; rows: MarketListRow[] }) {
  const { t, language } = useLanguage()
  const number = new Intl.NumberFormat(getLocale(language), { maximumFractionDigits: 2 })
  const currency = marketCurrencyFormatter(language, market)
  const movers = rows.filter(
    (row): row is MarketListRow & { changePercent: number } => row.changePercent !== undefined,
  )
  const groups = [
    {
      title: t('stocks.topGainers'),
      rows: movers
        .filter((row) => row.changePercent > 0)
        .sort((a, b) => b.changePercent - a.changePercent),
    },
    {
      title: t('stocks.topLosers'),
      rows: movers
        .filter((row) => row.changePercent < 0)
        .sort((a, b) => a.changePercent - b.changePercent),
    },
  ]
  return (
    <section className="movers-section" aria-labelledby="market-movers-title">
      <div className="overview-section-header">
        <div>
          <h2 id="market-movers-title">{t('stocks.marketMovers')}</h2>
          <p>{t('stocks.moversDescription')}</p>
        </div>
      </div>
      <div className="movers-grid">
        {groups.map((group) => (
          <section className="movers-card" key={group.title}>
            <h3>{group.title}</h3>
            {group.rows.length === 0 ? (
              <EmptyState className="movers-empty" title={t('stocks.noMovers')} />
            ) : (
              <ol>
                {group.rows.slice(0, 5).map((row, index) => (
                  <li key={row.symbol}>
                    <Link to={routePaths.stockDetails(market, row.symbol)}>
                      <span className="mover-rank">{index + 1}</span>
                      <StockAvatar market={market} symbol={row.symbol} name={row.name} />
                      <span className="mover-name">
                        <strong>{row.name}</strong>
                        <small>
                          {row.symbol} · {row.status}
                        </small>
                      </span>
                      <span className="mover-value">
                        <bdi>{row.price !== undefined ? currency.format(row.price) : '—'}</bdi>
                        <span
                          className={row.changePercent > 0 ? 'mover-positive' : 'mover-negative'}
                          dir="ltr"
                        >
                          {row.changePercent > 0 ? '+' : ''}
                          {number.format(row.changePercent)}%
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
            )}
          </section>
        ))}
      </div>
    </section>
  )
}

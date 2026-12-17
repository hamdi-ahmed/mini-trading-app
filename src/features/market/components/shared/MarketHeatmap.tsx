import { Link } from 'react-router'
import { useState } from 'react'
import type { CSSProperties } from 'react'
import { AppIcon } from '@/components/shared/AppIcon'
import { EmptyState } from '@/components/shared/EmptyState'
import { FullscreenPanel } from '@/components/shared/FullscreenPanel'
import { routePaths } from '@/constants/routes'
import { useLanguage } from '@/locales/LanguageContext'
import type { Market, MarketListRow } from '@/features/market/types/market.types'
import { getLocale, marketCurrencyFormatter } from '@/features/market/utils/format.utils'
import './market-heatmap.css'

export function MarketHeatmap({ market, rows }: { market: Market; rows: MarketListRow[] }) {
  const { t, language } = useLanguage()
  const [filter, setFilter] = useState('')
  const normalized = filter.trim().toLocaleLowerCase()
  const visible = rows.filter(({ symbol, name }) =>
    `${symbol} ${name}`.toLocaleLowerCase().includes(normalized),
  )
  const number = new Intl.NumberFormat(getLocale(language), {
    maximumFractionDigits: 2,
    signDisplay: 'exceptZero',
  })
  const money = marketCurrencyFormatter(language, market)
  return (
    <FullscreenPanel
      title={t('heatmap.title')}
      headingId="heatmap-title"
      icon={<AppIcon name="heatmap" />}
      description={t('heatmap.description')}
      actions={
        <span className="preview-badge">
          {visible.length} {t('stocks.stocksCount')}
        </span>
      }
    >
      <input
        aria-label={t('stocks.filterStocks')}
        className="stock-filter heatmap-filter"
        onChange={(event) => setFilter(event.target.value)}
        placeholder={t('stocks.searchStocks')}
        type="search"
        value={filter}
      />
      {visible.length ? (
        <div className="heatmap-grid">
          {visible.map(({ symbol, name, price, changePercent, status }) => {
            const tone =
              changePercent === undefined
                ? 'unknown'
                : changePercent > 0
                  ? 'positive'
                  : changePercent < 0
                    ? 'negative'
                    : 'neutral'
            const intensity =
              changePercent === undefined ? 0 : Math.min(Math.abs(changePercent) / 5, 1)
            return (
              <Link
                key={symbol}
                className={`heatmap-tile heatmap-${tone}`}
                style={{ '--heat-intensity': intensity } as CSSProperties}
                title={`${name} · ${status}`}
                to={routePaths.stockDetails(market, symbol)}
              >
                <strong>{symbol}</strong>
                <span className="heatmap-name">{name}</span>
                <bdi>{price === undefined ? '—' : money.format(price)}</bdi>
                <bdi className="heatmap-change">
                  {changePercent === undefined
                    ? t('marketFeed.waiting')
                    : `${number.format(changePercent)}%`}
                </bdi>
                <small>{status}</small>
              </Link>
            )
          })}
        </div>
      ) : (
        <EmptyState className="news-message" title={t('stocks.marketEmpty')} />
      )}
      <p className="overview-source">{t('heatmap.legend')}</p>
    </FullscreenPanel>
  )
}

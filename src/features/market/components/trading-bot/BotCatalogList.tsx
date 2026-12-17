import { Link } from 'react-router'
import { routePaths } from '@/constants/routes'
import { AppIcon } from '../../../../components/shared/AppIcon'
import { AppButton } from '../../../../components/shared/AppButton'
import { EmptyState } from '../../../../components/shared/EmptyState'
import { catalogBotStatus, catalogText, catalogValue } from '../../constants/catalog.translations'
import { useBotsCatalogDetails } from '../../hooks/useCatalogQueries'
import type { TradingBot } from '../../types/catalog.types'
import { formatCatalogCurrency, formatCatalogNumber } from '../../utils/catalog.format'
import { summarizeCatalogBots } from '../../utils/catalog.summary'

interface BotCatalogListProps {
  bots: TradingBot[]
  language: 'en' | 'ar'
  onSelect: (id: string) => void
}

export function BotCatalogList({ bots, language, onSelect }: BotCatalogListProps) {
  const detailQueries = useBotsCatalogDetails(bots)
  const totals = summarizeCatalogBots(bots)
  const t = (key: Parameters<typeof catalogText>[1]) => catalogText(language, key)
  const activity = detailQueries
    .flatMap((query) => query.data?.activity?.map((item) => ({ ...item, bot: query.data })) ?? [])
    .sort((left, right) => left.minutesAgo - right.minutesAgo)
    .slice(0, 10)
  const activityLoading = detailQueries.some((query) => query.isPending)
  const activityError = detailQueries.some((query) => query.isError)
  const formatNumber = (value: number, digits = 0) => formatCatalogNumber(value, language, digits)
  const marketLabel = (market: 'SA' | 'US') => t(market === 'SA' ? 'marketSA' : 'marketUS')
  const marketCurrency = (market: 'SA' | 'US', value: number) =>
    formatCatalogCurrency(value, market === 'SA' ? 'SAR' : 'USD', language)
  const marketTotals = (metric: 'capital' | 'pnl') => (
    <span className="market-catalog__market-totals">
      {(['SA', 'US'] as const).map((market) => (
        <span className="market-catalog__market-total" key={market}>
          <span className="market-catalog__market-total-label">{marketLabel(market)}</span>
          <strong>{marketCurrency(market, totals.byMarket[market][metric])}</strong>
        </span>
      ))}
    </span>
  )

  if (bots.length === 0) {
    return (
      <EmptyState
        className="market-catalog__empty"
        title={t('noBots')}
        icon={<AppIcon name="bot" />}
      />
    )
  }

  return (
    <div className="market-catalog__bot-dashboard">
      <section aria-label={t('botSummary')} className="market-catalog__bot-kpis">
        <article className="market-catalog__bot-kpi">
          <div className="market-catalog__bot-kpi-heading">
            <span>{t('totalCapital')}</span>
            <AppIcon name="cash" size={16} />
          </div>
          {marketTotals('capital')}
        </article>
        <article className="market-catalog__bot-kpi">
          <div className="market-catalog__bot-kpi-heading">
            <span>{t('totalPnl')}</span>
            <AppIcon name="value" size={16} />
          </div>
          {marketTotals('pnl')}
        </article>
        <article className="market-catalog__bot-kpi">
          <div className="market-catalog__bot-kpi-heading">
            <span>{t('activeBots')}</span>
            <AppIcon name="bot" size={16} />
          </div>
          <strong className="market-catalog__bot-kpi-value">
            {formatNumber(totals.activeBots)} / {formatNumber(totals.totalBots)}
          </strong>
        </article>
        <article className="market-catalog__bot-kpi">
          <div className="market-catalog__bot-kpi-heading">
            <span>{t('totalTrades')}</span>
            <AppIcon name="orders" size={16} />
          </div>
          <strong className="market-catalog__bot-kpi-value">{formatNumber(totals.trades)}</strong>
        </article>
      </section>

      <div className="market-catalog__bot-content">
        <section aria-label={t('botsTitle')} className="market-catalog__bot-cards">
          {bots.map((bot) => {
            const currency = bot.market === 'SA' ? 'SAR' : 'USD'
            const isRunning = bot.status === 'running'
            return (
              <article className="market-catalog__bot-card" key={bot.id}>
                <header className="market-catalog__bot-card-header">
                  <div className="min-w-0">
                    <h3>{bot.name}</h3>
                    <p>
                      {catalogValue(language, bot.strategy)} · {marketLabel(bot.market)}
                    </p>
                  </div>
                  <span className="market-catalog__status">
                    {catalogBotStatus(language, bot.status)}
                  </span>
                </header>

                <dl className="market-catalog__bot-card-stats">
                  <div>
                    <dt>{t('capital')}</dt>
                    <dd>{formatCatalogCurrency(bot.capital, currency, language)}</dd>
                  </div>
                  <div>
                    <dt>{t('pnl')}</dt>
                    <dd className={bot.pnl < 0 ? 'is-negative' : 'is-positive'}>
                      {formatCatalogCurrency(bot.pnl, currency, language)}
                    </dd>
                  </div>
                  <div>
                    <dt>{t('winRate')}</dt>
                    <dd>{formatNumber(bot.winRate, 1)}%</dd>
                  </div>
                </dl>

                <div aria-label={t('symbols')} className="market-catalog__bot-symbols">
                  {bot.symbols.map((symbol) => (
                    <span className="market-catalog__symbol-tag" dir="ltr" key={symbol}>
                      {symbol}
                    </span>
                  ))}
                </div>

                <div className="market-catalog__bot-card-actions">
                  <AppButton
                    aria-label={`${t('details')}: ${bot.name}`}
                    className="market-catalog__bot-details-button"
                    onClick={() => onSelect(bot.id)}
                    type="button"
                  >
                    <AppIcon name={language === 'ar' ? 'back' : 'arrow'} size={16} />
                  </AppButton>
                  <AppButton
                    aria-label={`${t(isRunning ? 'pauseBot' : 'startBot')}. ${t('actionsUnavailable')}`}
                    className="market-catalog__bot-toggle"
                    disabled
                    title={t('actionsUnavailable')}
                    type="button"
                  >
                    <AppIcon name={isRunning ? 'pause' : 'play'} size={16} />
                    {t(isRunning ? 'pauseBot' : 'startBot')}
                  </AppButton>
                </div>
              </article>
            )
          })}
        </section>

        <aside
          aria-labelledby="market-catalog-recent-activity"
          className="market-catalog__activity-panel"
        >
          <h2 id="market-catalog-recent-activity">{t('botActivity')}</h2>
          <p className="market-catalog__source">{t('botActivitySource')}</p>
          {activityLoading && activity.length === 0 ? (
            <p className="market-catalog__activity-message">{t('loadingBotActivity')}</p>
          ) : activity.length === 0 ? (
            <p className="market-catalog__activity-message">
              {activityError ? t('botActivityError') : t('botActivityEmpty')}
            </p>
          ) : (
            <>
              {activityError && (
                <p className="market-catalog__activity-message">{t('botActivityPartial')}</p>
              )}
              <ol className="market-catalog__activity-feed">
                {activity.map((item) => (
                  <li className="market-catalog__activity-feed-item" key={item.id}>
                    <span aria-hidden="true" className="market-catalog__activity-marker">
                      <AppIcon
                        name={item.type.toLowerCase() === 'sell' ? 'arrowDown' : 'arrow'}
                        size={14}
                      />
                    </span>
                    <div className="market-catalog__activity-details">
                      <strong>{catalogValue(language, item.type)}</strong>
                      <span>
                        {item.bot.name} ·{' '}
                        <Link
                          className="market-catalog__symbol-link"
                          dir="ltr"
                          to={routePaths.stockDetails(item.bot.market, item.symbol)}
                        >
                          {item.symbol}
                        </Link>
                      </span>
                      <span className="market-catalog__activity-meta">
                        {item.price != null &&
                          `${formatCatalogCurrency(
                            item.price,
                            item.bot.market === 'SA' ? 'SAR' : 'USD',
                            language,
                          )} · `}
                        {formatNumber(item.minutesAgo)} {t('minutesAgo')}
                      </span>
                    </div>
                  </li>
                ))}
              </ol>
            </>
          )}
        </aside>
      </div>
    </div>
  )
}

import { useState } from 'react'
import { Link } from 'react-router'
import { routePaths } from '@/constants/routes'
import { AppIcon } from '../../../../components/shared/AppIcon'
import { AppButton } from '../../../../components/shared/AppButton'
import { EmptyState } from '../../../../components/shared/EmptyState'
import { ResourceState } from '../../../../components/shared/ResourceState'
import { ChartPeriodSelector } from '@/features/market/components/shared/ChartPeriodSelector'
import { PriceChart } from '@/features/market/components/shared/PriceChart'
import { formatCatalogCurrency, formatCatalogNumber } from '../../utils/catalog.format'
import { useBotCatalogDetails } from '../../hooks/useCatalogQueries'
import { catalogBotStatus, catalogText, catalogValue } from '../../constants/catalog.translations'
import type { BotChartPeriod } from '../../types/catalog.types'

interface BotCatalogDetailProps {
  id: string
  language: 'en' | 'ar'
  onBack: () => void
}

export function BotCatalogDetail({ id, language, onBack }: BotCatalogDetailProps) {
  const query = useBotCatalogDetails(id)
  const [period, setPeriod] = useState<BotChartPeriod>('1M')
  const bot = query.data
  const t = (key: Parameters<typeof catalogText>[1]) => catalogText(language, key)
  const currency = (value: number) =>
    formatCatalogCurrency(value, bot?.market === 'US' ? 'USD' : 'SAR', language)
  const number = (value: number) => formatCatalogNumber(value, language)
  const points = bot?.chartPoints[period] ?? []
  const stat = (label: string, value: string) => (
    <div className="market-catalog__stat" key={label}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  )

  return (
    <section aria-labelledby="market-catalog-detail-title" className="market-catalog__detail">
      <AppButton className="market-catalog__back" onClick={onBack} type="button">
        <AppIcon name={language === 'ar' ? 'forward' : 'back'} /> {t('back')}
      </AppButton>
      <ResourceState
        className="market-catalog__state"
        error={query.isError}
        errorMessage={bot ? t('refreshError') : t('botError')}
        hasData={Boolean(bot)}
        loading={query.isPending}
        loadingMessage={t('loadingDetails')}
        onRetry={() => void query.refetch()}
      >
        {bot && (
          <>
            <header className="market-catalog__detail-header">
              <div>
                <h2 id="market-catalog-detail-title">{bot.name}</h2>
                <p className="market-catalog__muted">
                  {catalogValue(language, bot.strategy)} ·{' '}
                  {t(bot.market === 'SA' ? 'marketSA' : 'marketUS')} ·{' '}
                  <span className="market-catalog__status">
                    {catalogBotStatus(language, bot.status)}
                  </span>
                </p>
              </div>
              <div className="market-catalog__detail-actions">
                <AppButton
                  aria-label={`${t(bot.status === 'running' ? 'pauseBot' : 'startBot')}. ${t('actionsUnavailable')}`}
                  disabled
                  title={t('actionsUnavailable')}
                  type="button"
                >
                  {t(bot.status === 'running' ? 'pauseBot' : 'startBot')}
                </AppButton>
                <AppIcon className="market-catalog__hero-icon" name="bot" />
              </div>
            </header>
            <p className="market-catalog__source">
              {t('source')}: {t('botSource')}
            </p>
            <dl className="market-catalog__stats">
              {stat(t('capital'), currency(bot.capital))}
              {stat(t('pnl'), currency(bot.pnl))}
              {stat(t('winRate'), `${number(bot.winRate)}%`)}
              {stat(t('trades'), number(bot.trades))}
              {stat(t('runtime'), number(bot.runtimeHours))}
              {stat(t('recentTrades'), number(bot.last24hTrades))}
              {stat(t('networks'), number(bot.networks))}
              {stat(
                t('priceRange'),
                `${number(bot.priceRange.min)} – ${number(bot.priceRange.max)}`,
              )}
              {stat(t('gridProfit'), currency(bot.gridProfit))}
              {stat(t('fees'), currency(bot.fees))}
              <div className="market-catalog__stat" key="symbols">
                <dt>{t('symbols')}</dt>
                <dd className="market-catalog__symbols">
                  {bot.symbols.length
                    ? bot.symbols.map((symbol) => (
                        <Link
                          className="market-catalog__symbol-link"
                          dir="ltr"
                          key={symbol}
                          to={routePaths.stockDetails(bot.market, symbol)}
                        >
                          {symbol}
                        </Link>
                      ))
                    : t('unknown')}
                </dd>
              </div>
            </dl>
            {bot.activity && (
              <section
                aria-labelledby="market-catalog-bot-activity"
                className="market-catalog__profile-section"
              >
                <h3 id="market-catalog-bot-activity">{t('botActivity')}</h3>
                <p className="market-catalog__source">{t('botActivitySource')}</p>
                {bot.activity.length === 0 ? (
                  <p className="market-catalog__empty">{t('botActivityEmpty')}</p>
                ) : (
                  <ul className="market-catalog__activity">
                    {bot.activity.map((activity) => (
                      <li className="market-catalog__activity-item" key={activity.id}>
                        <span className="market-catalog__activity-type">
                          {catalogValue(language, activity.type)}
                        </span>
                        <Link
                          className="market-catalog__symbol-link"
                          dir="ltr"
                          to={routePaths.stockDetails(bot.market, activity.symbol)}
                        >
                          {activity.symbol}
                        </Link>
                        {activity.price != null && <span>{currency(activity.price)}</span>}
                        <span>
                          {number(activity.minutesAgo)} {t('minutesAgo')}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            )}
            <section aria-label={t('chartPeriod')} className="market-catalog__chart-section">
              <header className="market-catalog__section-header">
                <h3>{t('chartPeriod')}</h3>
                <ChartPeriodSelector period={period} onChange={setPeriod} />
              </header>
              {points.length ? (
                <PriceChart label={`${bot.name} · ${period}`} points={points} />
              ) : (
                <EmptyState
                  className="market-catalog__empty"
                  title={t('chartUnavailable')}
                  icon={<AppIcon name="trend" />}
                />
              )}
            </section>
          </>
        )}
      </ResourceState>
    </section>
  )
}

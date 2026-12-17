import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { routePaths, routes } from '@/constants/routes'
import { EmptyState } from '@/components/shared/EmptyState'
import { ResourceState } from '@/components/shared/ResourceState'
import { BackLink } from '@/components/shared/BackLink'
import { useLanguage } from '@/locales/LanguageContext'
import { StockCompany } from '@/features/market/components/shared/StockCompany'
import { StockHistory } from '@/features/market/components/shared/StockHistory'
import { InternationalStockPrice } from '../components/international/InternationalStockPrice'
import { SaudiStockPrice } from '../components/saudi/SaudiStockPrice'
import { StockTrades } from '@/features/market/components/shared/StockTrades'
import { useStockDetails } from '@/features/market/hooks/useStockDetails'
import { ChartPeriod } from '@/features/market/types/chart.types'
import { Market } from '@/features/market/types/market.types'

function StockDetails({ market, symbol }: { market: Market; symbol: string }) {
  const { t } = useLanguage()
  const [period, setPeriod] = useState<ChartPeriod>(ChartPeriod.Month)
  const { company, history, trades } = useStockDetails(market, symbol, period)
  const { data: details, isPending, isError, refetch } = company

  return (
    <div className="page-content detail-page">
      <BackLink to={routePaths.market(market)} title={t('returnToMarket')} />
      {market === Market.Saudi && (
        <ResourceState
          className="market-message"
          loading={isPending}
          error={isError}
          hasData={details !== undefined}
          loadingMessage={t('marketLoading')}
          errorMessage={t('marketUnavailable')}
          onRetry={() => void refetch()}
        />
      )}
      {market === Market.US ? (
        <InternationalStockPrice symbol={symbol} />
      ) : (
        <SaudiStockPrice symbol={symbol} company={details} />
      )}
      <StockHistory
        market={market}
        symbol={symbol}
        period={period}
        onPeriodChange={setPeriod}
        query={history}
      />
      <div className="detail-grid">
        <StockCompany market={market} query={company} />
        <StockTrades market={market} query={trades} />
      </div>
    </div>
  )
}

export function StockDetailsPage() {
  const { market, symbol } = useParams()
  const { t } = useLanguage()
  if (
    (market !== Market.Saudi && market !== Market.US) ||
    !symbol ||
    !(market === Market.Saudi ? /^\d{4}$/ : /^[A-Z][A-Z0-9.-]{0,14}$/).test(symbol)
  ) {
    return (
      <div className="page-content">
        <EmptyState title={t('detailInvalid')} />
        <Link className="text-link" to={routes.market}>
          {t('returnToMarket')}
        </Link>
      </div>
    )
  }
  return <StockDetails key={`${market}:${symbol}`} market={market} symbol={symbol} />
}

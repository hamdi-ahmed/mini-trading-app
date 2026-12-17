import { useCallback, useState } from 'react'
import { Link, useParams } from 'react-router'
import { AppButton } from '../../components/shared/AppButton'
import { AppTable } from '../../components/shared/AppTable'
import { EmptyState } from '../../components/shared/EmptyState'
import { useLanguage } from '../../locales/LanguageContext'
import { useAuth } from '../auth/AuthContext'
import { PriceChart } from './components/PriceChart'
import { statusLabels } from './constants/feed-status'
import { useMarketStocks } from './hooks/useMarketStocks'
import { useStockResource } from './hooks/useStockResource'
import { loadCompanyDetails, loadStockHistory, loadStockTrades } from './services/stock-details.service'
import type { CompanyDetails } from './services/stock-details.service'
import type { ChartPeriod } from './services/overview.service'
import type { Market } from './types/market.types'
import { iexDailyValue, quoteStatus } from './utils/market.utils'

const periods: ChartPeriod[] = ['1D', '1W', '1M', '3M', '1Y']

function StockPrice({ market, symbol, company }: { market: Market; symbol: string; company?: CompanyDetails }) {
  return market === 'US' ? <UsStockPrice symbol={symbol} /> : <SaudiStockPrice symbol={symbol} company={company} />
}

function SaudiStockPrice({ symbol, company }: { symbol: string; company?: CompanyDetails }) {
  const { t, language } = useLanguage()
  const formatter = new Intl.NumberFormat(language === 'ar' ? 'ar-SA' : 'en-US', { style: 'currency', currency: 'SAR' })
  if (!company) return null
  const name = language === 'ar' ? company.nameAr ?? company.name : company.name
  return <section className="detail-card detail-hero">
    <p className="overview-kicker">{company.exchange ?? t('saudiMarket')} · {company.isMock ? t('feedIllustrative') : t('feedSnapshot')}</p>
    <h1>{name ?? symbol}</h1><p className="detail-subtitle"><bdi>{symbol}</bdi> · {language === 'ar' ? company.sectorAr ?? company.sector : company.sector}</p>
    <div className="detail-quote"><strong><bdi>{company.price === undefined ? '—' : formatter.format(company.price)}</bdi></strong>
      {company.changePercent !== undefined && <span className={company.changePercent >= 0 ? 'mover-positive' : 'mover-negative'}>
        <bdi>{company.changePercent > 0 ? '+' : ''}{company.changePercent.toFixed(2)}%</bdi></span>}</div>
    <p className="overview-source">{company.isMock ? t('saudiSource') : t('feedSnapshot')}</p>
    <QuoteMetrics currency="SAR" values={{ open: company.dayOpen, low: company.dayLow, high: company.dayHigh,
      volume: company.volume, bid: company.bid, ask: company.ask }} />
  </section>
}

function UsStockPrice({ symbol }: { symbol: string }) {
  const { t, language } = useLanguage()
  const state = useMarketStocks('US', symbol)
  const instrument = state.instruments[0]
  const quote = instrument && state.quotes[instrument.id]
  const status = quoteStatus(quote, instrument ? state.modes[instrument.id] ?? 'snapshot' : 'snapshot', state.connection, state.now)
  const formatter = new Intl.NumberFormat(language === 'ar' ? 'ar-SA' : 'en-US', { style: 'currency', currency: 'USD' })
  const previous = quote?.previousClose?.value
  const price = quote?.price?.value
  const change = price !== undefined && previous !== undefined ? (price - previous) / previous * 100 : undefined
  return <section className="detail-card detail-hero">
    <p className="overview-kicker">{instrument?.exchange ?? t('internationalMarket')} · Alpaca IEX</p>
    <h1>{instrument?.name ?? symbol}</h1><p className="detail-subtitle"><bdi>{symbol}</bdi></p>
    {state.loading && <p role="status">{t('marketLoading')}</p>}
    {state.error && <div role="alert"><p>{state.error === 'entitlement' ? t('liveRequirements') : t('marketUnavailable')}</p>
      <AppButton className="text-link" onClick={state.retry} type="button">{t('retry')}</AppButton></div>}
    {!state.loading && !state.error && <>
      <div className="detail-quote"><strong><bdi>{price === undefined ? '—' : formatter.format(price)}</bdi></strong>
        {change !== undefined && <span className={change >= 0 ? 'mover-positive' : 'mover-negative'}><bdi>{change > 0 ? '+' : ''}{change.toFixed(2)}%</bdi></span>}
        <span className="stock-status">{t(statusLabels[status])}</span></div>
      <p className="overview-source">{t('iexSource')}</p>
      {quote?.price && <p className="overview-source">{t('priceAsOf')}: <time dateTime={quote.price.asOf}>{new Date(quote.price.asOf).toLocaleString(language === 'ar' ? 'ar-SA' : 'en-US')}</time></p>}
      {state.snapshotError && <p className="market-warning" role="status">{t('snapshotError')} <AppButton className="text-link" onClick={state.retry} type="button">{t('retry')}</AppButton></p>}
      {state.connection === 'unavailable' && <p className="market-warning" role="alert">{t('streamUnavailable')} <AppButton className="text-link" onClick={state.retry} type="button">{t('retry')}</AppButton></p>}
      <QuoteMetrics currency="USD" values={{ open: iexDailyValue(quote, quote?.dayOpen), low: iexDailyValue(quote, quote?.dayLow),
        high: iexDailyValue(quote, quote?.dayHigh), volume: iexDailyValue(quote, quote?.volume),
        bid: quote?.bid?.value, ask: quote?.ask?.value }} />
    </>}
  </section>
}

function QuoteMetrics({ currency, values }: { currency: 'SAR' | 'USD'; values: Record<'open' | 'low' | 'high' | 'volume' | 'bid' | 'ask', number | undefined> }) {
  const { t, language } = useLanguage()
  const number = new Intl.NumberFormat(language === 'ar' ? 'ar-SA' : 'en-US', { maximumFractionDigits: 2 })
  return <dl className="detail-metrics">
    {([
      ['detailOpen', values.open, true], ['detailDayLow', values.low, true], ['detailDayHigh', values.high, true],
      ['detailVolume', values.volume, false], ['detailBid', values.bid, true], ['detailAsk', values.ask, true],
    ] as const).map(([label, value, money]) => <div key={label}><dt>{t(label)}</dt>
      <dd><bdi>{value === undefined ? '—' : `${money ? `${currency} ` : ''}${number.format(value)}`}</bdi></dd></div>)}
  </dl>
}

function StockDetails({ market, symbol }: { market: Market; symbol: string }) {
  const { t, language } = useLanguage()
  const { authorizedRequest } = useAuth()
  const [period, setPeriod] = useState<ChartPeriod>('1M')
  const companyLoader = useCallback((signal: AbortSignal) => loadCompanyDetails(authorizedRequest, market, symbol, signal), [authorizedRequest, market, symbol])
  const historyLoader = useCallback((signal: AbortSignal) => loadStockHistory(authorizedRequest, market, symbol, period, signal), [authorizedRequest, market, symbol, period])
  const tradesLoader = useCallback((signal: AbortSignal) => loadStockTrades(authorizedRequest, market, symbol, signal), [authorizedRequest, market, symbol])
  const company = useStockResource(`${market}:${symbol}:company`, companyLoader)
  const history = useStockResource(`${market}:${symbol}:${period}`, historyLoader)
  const trades = useStockResource(`${market}:${symbol}:trades`, tradesLoader)
  const details = company.result.status === 'ready' ? company.result.data : undefined
  const number = new Intl.NumberFormat(language === 'ar' ? 'ar-SA' : 'en-US', { maximumFractionDigits: 2 })
  const date = new Intl.DateTimeFormat(language === 'ar' ? 'ar-SA' : 'en-US', { dateStyle: 'medium' })
  const time = new Intl.DateTimeFormat(language === 'ar' ? 'ar-SA' : 'en-US', { dateStyle: 'short', timeStyle: 'medium' })
  const points = history.result.status === 'ready' ? history.result.data : []
  const first = points[0]
  const last = points.at(-1)
  const description = language === 'ar' ? details?.descriptionAr ?? details?.description : details?.description

  return <div className="page-content detail-page">
    <Link className="text-link" to={`/?market=${market}`}>{t('returnToMarket')}</Link>
    {market === 'SA' && company.result.status === 'loading' && <p className="market-message" role="status">{t('marketLoading')}</p>}
    {market === 'SA' && company.result.status === 'error' && <div className="market-message" role="alert">
      {t('marketUnavailable')} <AppButton className="text-link" onClick={company.retry} type="button">{t('retry')}</AppButton></div>}
    <StockPrice market={market} symbol={symbol} company={details} />
    <section className="detail-card" aria-labelledby="stock-chart-title">
      <header className="overview-chart-header"><div><p className="overview-kicker">{t('marketChart')}</p>
        <h2 id="stock-chart-title">{t('detailPriceHistory')}</h2></div>
        <div className="chart-periods" role="group" aria-label={t('chartRange')}>
          {periods.map((option) => <AppButton aria-pressed={period === option} key={option} onClick={() => setPeriod(option)} type="button">{option}</AppButton>)}
        </div></header>
      <p className="overview-source">{market === 'SA' ? t('detailChartIllustrative') : t('detailChartIex')}</p>
      {history.result.status === 'loading' && <p className="overview-placeholder" role="status">{t('marketLoading')}</p>}
      {history.result.status === 'error' && <div className="overview-placeholder" role="alert">{t('chartUnavailable')}
        <AppButton className="text-link" onClick={history.retry} type="button">{t('retry')}</AppButton></div>}
      {history.result.status === 'ready' && !last && <EmptyState className="overview-placeholder" title={t('chartEmpty')} />}
      {first && last && <><PriceChart label={`${symbol}: ${t('chartFirst')} ${number.format(first.close)}, ${t('chartLast')} ${number.format(last.close)}`} points={points} />
        <div className="chart-dates"><time dateTime={first.timestamp}>{date.format(new Date(first.timestamp))}</time>
          <time dateTime={last.timestamp}>{date.format(new Date(last.timestamp))}</time></div></>}
    </section>
    <div className="detail-grid">
      <section className="detail-card"><h2>{t('detailCompany')}</h2><p className="overview-source">{market === 'US' ? t('detailFmp') : details?.isMock === false ? t('feedSnapshot') : t('saudiSource')}</p>
        {company.result.status === 'loading' && <p className="detail-text" role="status">{t('marketLoading')}</p>}
        {company.result.status === 'error' && <div className="detail-text" role="alert">{t('detailCompanyUnavailable')} <AppButton className="text-link" onClick={company.retry} type="button">{t('retry')}</AppButton></div>}
        {details && <><p className="detail-text">{description ?? t('detailNoDescription')}</p>
          {details.partial && <p className="market-warning" role="status">{t('detailPartialFundamentals')}</p>}
          <dl className="detail-metrics">{([
            ['detailSector', language === 'ar' ? details.sectorAr ?? details.sector : details.sector],
            ['detailIndustry', language === 'ar' ? details.industryAr ?? details.industry : details.industry],
            ['detailMarketCap', details.marketCap === undefined ? undefined : `${details.marketCapCurrency} ${number.format(details.marketCap)}`],
            ['detailPe', details.peRatio === undefined ? undefined : number.format(details.peRatio)],
            ['detailEps', details.eps === undefined ? undefined : `${details.epsCurrency} ${number.format(details.eps)}`],
            ['detailAverageVolume', details.averageVolume === undefined ? undefined : number.format(details.averageVolume)],
          ] as const).map(([label, value]) => <div key={label}><dt>{t(label)}</dt><dd><bdi>{value ?? '—'}</bdi></dd></div>)}</dl></>}
      </section>
      <section className="detail-card"><h2>{t('detailTrades')}</h2><p className="overview-source">{market === 'SA' ? t('detailTradesIllustrative') : t('detailTradesIex')}</p>
        {trades.result.status === 'loading' && <p className="detail-text" role="status">{t('marketLoading')}</p>}
        {trades.result.status === 'error' && <div className="detail-text" role="alert">{t('detailTradesUnavailable')} <AppButton className="text-link" onClick={trades.retry} type="button">{t('retry')}</AppButton></div>}
        {trades.result.status === 'ready' && (trades.result.data.length === 0 ? <EmptyState className="detail-text" title={t('detailTradesEmpty')} /> :
          <AppTable className="stock-table" containerClassName="stock-table-container" rows={trades.result.data.slice(0, 6)}
            rowKey={(trade) => trade.id} columns={[
              { key: 'time', label: t('detailTime'), render: (trade) => <time dateTime={trade.executedAt}>{time.format(new Date(trade.executedAt))}</time> },
              { key: 'price', label: t('price'), render: (trade) => <bdi>{number.format(trade.price)}</bdi> },
              { key: 'quantity', label: t('detailQuantity'), render: (trade) => <bdi>{number.format(trade.quantity)}</bdi> },
            ]} />)}
      </section>
    </div>
  </div>
}

export function StockDetailsPage() {
  const { market, symbol } = useParams()
  const { t } = useLanguage()
  if ((market !== 'SA' && market !== 'US') || !symbol ||
    !(market === 'SA' ? /^\d{4}$/ : /^[A-Z][A-Z0-9.-]{0,14}$/).test(symbol)) {
    return <div className="page-content"><EmptyState title={t('detailInvalid')} />
      <Link className="text-link" to="/">{t('returnToMarket')}</Link></div>
  }
  return <StockDetails key={`${market}:${symbol}`} market={market} symbol={symbol} />
}

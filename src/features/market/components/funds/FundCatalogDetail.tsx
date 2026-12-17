import { useState } from 'react'
import { AppIcon } from '../../../../components/shared/AppIcon'
import { AppButton } from '../../../../components/shared/AppButton'
import { EmptyState } from '../../../../components/shared/EmptyState'
import { ResourceState } from '../../../../components/shared/ResourceState'
import { PriceChart } from '@/features/market/components/shared/PriceChart'
import {
  formatCatalogCurrency,
  formatCatalogDate,
  formatCatalogNumber,
  sliceFundHistoryByRange,
} from '../../utils/catalog.format'
import { useFundCatalogDetails, useFundCatalogHistory } from '../../hooks/useCatalogQueries'
import { catalogFundRange, catalogText, catalogValue } from '../../constants/catalog.translations'
import type { FundRange } from '../../types/catalog.types'

interface FundCatalogDetailProps {
  symbol: string
  language: 'en' | 'ar'
}

export function FundCatalogDetail({ symbol, language }: FundCatalogDetailProps) {
  const details = useFundCatalogDetails(symbol)
  const history = useFundCatalogHistory(symbol)
  const [range, setRange] = useState<FundRange>('1W')
  const fund = details.data
  const fundHistory = history.data
  const visiblePoints = fundHistory ? sliceFundHistoryByRange(fundHistory.points, range) : []
  const t = (key: Parameters<typeof catalogText>[1]) => catalogText(language, key)
  const currency = (value: number) => formatCatalogCurrency(value, 'SAR', language)
  const percent = (value: number) => `${formatCatalogNumber(value, language)}%`
  const profile = fund?.profile

  const stat = (label: string, value: string | undefined) =>
    value ? (
      <div className="market-catalog__stat" key={label}>
        <dt>{label}</dt>
        <dd>{value}</dd>
      </div>
    ) : null

  return (
    <section aria-labelledby="market-catalog-detail-title" className="market-catalog__detail">
      <ResourceState
        className="market-catalog__state"
        error={details.isError}
        errorMessage={details.data ? t('refreshError') : t('fundError')}
        hasData={Boolean(fund)}
        loading={details.isPending}
        loadingMessage={t('loadingDetails')}
        onRetry={() => void details.refetch()}
      >
        {fund && (
          <>
            <header className="market-catalog__detail-header">
              <div className="market-catalog__fund-identity">
                <span aria-hidden="true" className="market-catalog__fund-avatar">
                  {fund.name.trim().slice(0, 1).toLocaleUpperCase()}
                </span>
                <div className="market-catalog__fund-heading">
                  <div className="market-catalog__fund-badges">
                    <h2 id="market-catalog-detail-title">{fund.name}</h2>
                    {profile?.category && (
                      <span className="market-catalog__fund-badge">
                        {catalogValue(language, profile.category)}
                      </span>
                    )}
                    {profile?.riskLevel && (
                      <span className="market-catalog__fund-badge">
                        {t('risk')}: {catalogValue(language, profile.riskLevel)}
                      </span>
                    )}
                  </div>
                  <p className="market-catalog__muted">
                    <span dir="ltr">{fund.symbol}</span>
                    {fund.provider ? ` · ${fund.provider}` : ''}
                  </p>
                  <div className="market-catalog__fund-current-value">
                    <strong>{currency(fund.nav)}</strong>
                    <span className={fund.changePercent < 0 ? 'is-negative' : 'is-positive'}>
                      {fund.changePercent > 0 ? '+' : ''}
                      {percent(fund.changePercent)}
                    </span>
                  </div>
                </div>
              </div>
              <div className="market-catalog__fund-header-actions">
                <AppButton
                  aria-label={`${t('sell')}. ${t('actionsUnavailable')}`}
                  disabled
                  title={t('actionsUnavailable')}
                  type="button"
                >
                  {t('sell')}
                </AppButton>
                <AppButton
                  aria-label={`${t('invest')}. ${t('actionsUnavailable')}`}
                  disabled
                  title={t('actionsUnavailable')}
                  type="button"
                >
                  {t('invest')}
                </AppButton>
              </div>
            </header>
            <p className="market-catalog__source">
              {t('source')}: {t(fund.isMock ? 'fundSnapshotIllustrative' : 'fundSnapshotBackend')}
            </p>
            <dl className="market-catalog__fund-info-bar">
              <div>
                <dt>{t('asOf')}</dt>
                <dd>{formatCatalogDate(fund.navAsOf, language)}</dd>
              </div>
              {profile?.category && (
                <div>
                  <dt>{t('category')}</dt>
                  <dd>{catalogValue(language, profile.category)}</dd>
                </div>
              )}
              {profile?.riskLevel && (
                <div>
                  <dt>{t('risk')}</dt>
                  <dd>{catalogValue(language, profile.riskLevel)}</dd>
                </div>
              )}
              {profile?.minimumSubscription != null && (
                <div>
                  <dt>{t('minSubscription')}</dt>
                  <dd>{currency(profile.minimumSubscription)}</dd>
                </div>
              )}
            </dl>
            <div className="market-catalog__fund-layout">
              <div className="market-catalog__fund-primary">
                <section className="market-catalog__profile-section">
                  <h3>{t('fundDetails')}</h3>
                  {!profile && <p className="market-catalog__partial">{t('fundProfilePartial')}</p>}
                  <dl className="market-catalog__stats">
                    {stat(t('asOf'), formatCatalogDate(fund.navAsOf, language))}
                    {stat(t('fundSector'), fund.sector)}
                    {stat(t('fundIndustry'), fund.industry)}
                    {stat(t('category'), catalogValue(language, profile?.category))}
                    {stat(t('risk'), catalogValue(language, profile?.riskLevel))}
                    {stat(t('dividends'), catalogValue(language, profile?.dividendFrequency))}
                    {stat(t('evaluation'), catalogValue(language, profile?.evaluationFrequency))}
                    {profile?.inceptionDate &&
                      stat(t('inception'), formatCatalogDate(profile.inceptionDate, language))}
                    {profile?.minimumSubscription != null &&
                      stat(t('minSubscription'), currency(profile.minimumSubscription))}
                    {profile?.minimumAdditionalSubscription != null &&
                      stat(
                        t('minAdditionalSubscription'),
                        currency(profile.minimumAdditionalSubscription),
                      )}
                    {profile?.minimumRedemption != null &&
                      stat(t('minRedemption'), currency(profile.minimumRedemption))}
                    {profile?.minimumLevelFundAmount != null &&
                      stat(t('minimumFundAmount'), currency(profile.minimumLevelFundAmount))}
                    {profile?.subscriptionFeePercent != null &&
                      stat(t('subscriptionFee'), percent(profile.subscriptionFeePercent))}
                    {profile?.redemptionFeePercent != null &&
                      stat(t('redemptionFee'), percent(profile.redemptionFeePercent))}
                    {profile?.inceptionPrice != null &&
                      stat(t('inceptionPrice'), currency(profile.inceptionPrice))}
                    {profile?.changeSinceInceptionPercent != null &&
                      stat(t('inceptionChange'), percent(profile.changeSinceInceptionPercent))}
                    {profile?.lastPricingDate &&
                      stat(
                        t('lastPricingDate'),
                        formatCatalogDate(profile.lastPricingDate, language),
                      )}
                  </dl>
                </section>
                <section
                  aria-labelledby="market-catalog-fund-history"
                  className="market-catalog__chart-section"
                >
                  <header className="market-catalog__section-header">
                    <h3 id="market-catalog-fund-history">{t('fundHistory')}</h3>
                    <div
                      aria-label={catalogText(language, 'chartPeriod')}
                      className="market-catalog__periods"
                      role="group"
                    >
                      {(['1W', '1M', '3M', '6M', '1Y', 'YTD', 'Max'] as const).map((option) => (
                        <AppButton
                          aria-pressed={range === option}
                          className="market-catalog__period"
                          key={option}
                          onClick={() => setRange(option)}
                          type="button"
                        >
                          {catalogFundRange(language, option)}
                        </AppButton>
                      ))}
                    </div>
                  </header>
                  <ResourceState
                    className="market-catalog__state"
                    error={history.isError}
                    errorMessage={fundHistory ? t('refreshError') : t('historyError')}
                    hasData={Boolean(fundHistory)}
                    loading={history.isPending}
                    loadingMessage={t('loadingHistory')}
                    onRetry={() => void history.refetch()}
                  >
                    {fundHistory && (
                      <>
                        <p className="market-catalog__source">
                          {t('source')}:{' '}
                          {t(fundHistory.isMock ? 'fundHistoryIllustrative' : 'fundHistoryBackend')}
                        </p>
                        {visiblePoints.length ? (
                          <PriceChart
                            label={`${fund.name} · ${t('fundHistory')}`}
                            points={visiblePoints}
                          />
                        ) : (
                          <EmptyState
                            className="market-catalog__empty"
                            title={t('noHistory')}
                            icon={<AppIcon name="trend" />}
                          />
                        )}
                      </>
                    )}
                  </ResourceState>
                </section>
              </div>
              <aside className="market-catalog__fund-aside">
                {Boolean(profile?.assetAllocation?.length) && (
                  <section
                    aria-labelledby="market-catalog-fund-allocation"
                    className="market-catalog__profile-section"
                  >
                    <h3 id="market-catalog-fund-allocation">{t('allocation')}</h3>
                    <ul className="market-catalog__allocation-list">
                      {profile?.assetAllocation?.map((item) => (
                        <li className="market-catalog__allocation" key={item.key}>
                          <span>{catalogValue(language, item.key)}</span>
                          <span>
                            {formatCatalogNumber(item.min, language)}–
                            {formatCatalogNumber(item.max, language)}%
                          </span>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
                {Boolean(profile?.documents?.length) && (
                  <section
                    aria-labelledby="market-catalog-fund-documents"
                    className="market-catalog__profile-section"
                  >
                    <h3 id="market-catalog-fund-documents">{t('documents')}</h3>
                    <ul className="market-catalog__documents">
                      {profile?.documents?.map((document) => (
                        <li className="market-catalog__document" key={document.key}>
                          {document.href === '#' ? (
                            <span aria-disabled="true">
                              {catalogValue(language, document.key)} · {t('documentUnavailable')}
                            </span>
                          ) : (
                            <a href={document.href} rel="noreferrer" target="_blank">
                              {catalogValue(language, document.key)}
                              <AppIcon name="arrow" size={14} />
                            </a>
                          )}
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
                {(profile?.zakatNote || profile?.zakatHistory?.length) && (
                  <section
                    aria-labelledby="market-catalog-fund-zakat"
                    className="market-catalog__profile-section"
                  >
                    <h3 id="market-catalog-fund-zakat">{t('zakat')}</h3>
                    {profile.zakatNote && (
                      <p className="market-catalog__zakat-note">
                        <strong>{t('zakatNote')}: </strong>
                        {catalogValue(language, profile.zakatNote)}
                      </p>
                    )}
                    {Boolean(profile.zakatHistory?.length) && (
                      <ul className="market-catalog__zakat-history">
                        {profile.zakatHistory?.map((entry) => (
                          <li className="market-catalog__zakat-entry" key={entry.year}>
                            <span>{entry.year}</span>
                            <span>
                              {t('amountPerYear')}: {currency(entry.amountPerYear)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                )}
              </aside>
            </div>
          </>
        )}
      </ResourceState>
    </section>
  )
}

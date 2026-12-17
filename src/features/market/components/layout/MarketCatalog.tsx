import { useDeferredValue, useMemo, useState } from 'react'
import { ResourceState } from '../../../../components/shared/ResourceState'
import { useLanguage } from '../../../../locales/LanguageContext'
import { BotCatalogDetail } from '../trading-bot/BotCatalogDetail'
import { BotCatalogList } from '../trading-bot/BotCatalogList'
import { FundCatalogDetail } from '../funds/FundCatalogDetail'
import { FundCatalogList } from '../funds/FundCatalogList'
import { MarketNewsFeed } from '../news/MarketNewsFeed'
import { NewsMarket } from '../../types/news.types'
import { useBotsCatalog, useFundsCatalog } from '../../hooks/useCatalogQueries'
import { catalogText } from '../../constants/catalog.translations'
import type { MarketCatalogKind } from '../../types/catalog.types'
import './catalog.css'

export interface MarketCatalogProps {
  kind: MarketCatalogKind
}

export function MarketCatalog({ kind }: MarketCatalogProps) {
  const { language } = useLanguage()
  const [selection, setSelection] = useState<{ kind: MarketCatalogKind; id: string } | null>(null)
  const [fundSearch, setFundSearch] = useState('')
  const fundsQuery = useFundsCatalog(kind === 'funds')
  const botsQuery = useBotsCatalog(kind === 'bots')

  const deferredFundSearch = useDeferredValue(fundSearch.trim().toLocaleLowerCase())
  const visibleFunds = useMemo(
    () =>
      (fundsQuery.data ?? []).filter((fund) =>
        [fund.name, fund.symbol, fund.provider]
          .filter(Boolean)
          .some((value) => value?.toLocaleLowerCase().includes(deferredFundSearch)),
      ),
    [deferredFundSearch, fundsQuery.data],
  )
  const isFunds = kind === 'funds'
  const selectedId = !isFunds && selection?.kind === 'bots' ? selection.id : null
  const selectedFundSymbol = selection?.kind === 'funds' ? selection.id : null
  const activeFund =
    visibleFunds.find((fund) => fund.symbol === selectedFundSymbol) ?? visibleFunds[0]
  const selectItem = (id: string) => setSelection({ kind, id })
  const goBack = () => setSelection(null)
  const title = catalogText(language, isFunds ? 'fundsTitle' : 'botsTitle')
  const description = catalogText(language, isFunds ? 'fundsDescription' : 'botsDescription')

  return (
    <section
      aria-label={selectedId ? title : undefined}
      aria-labelledby={selectedId ? undefined : 'market-catalog-title'}
      className="market-catalog"
    >
      {!selectedId && (
        <header className="market-catalog__header">
          <div>
            <h2 id="market-catalog-title">{title}</h2>
            <p className="market-catalog__description">{description}</p>
          </div>
        </header>
      )}
      {selectedId && !isFunds && (
        <BotCatalogDetail key={selectedId} onBack={goBack} id={selectedId} language={language} />
      )}
      {isFunds && (
        <ResourceState
          className="market-catalog__state"
          error={fundsQuery.isError}
          errorMessage={
            fundsQuery.data
              ? catalogText(language, 'refreshError')
              : catalogText(language, 'fundsError')
          }
          hasData={Boolean(fundsQuery.data)}
          loading={fundsQuery.isPending}
          loadingMessage={catalogText(language, 'loadingFunds')}
          onRetry={() => void fundsQuery.refetch()}
        >
          {fundsQuery.data && (
            <>
              {visibleFunds.length > 0 && (
                <p className="market-catalog__source">
                  {catalogText(language, 'source')}:{' '}
                  {catalogText(
                    language,
                    visibleFunds.every((fund) => fund.isMock)
                      ? 'fundSnapshotIllustrative'
                      : visibleFunds.some((fund) => fund.isMock)
                        ? 'fundSourcesMixed'
                        : 'fundSnapshotBackend',
                  )}
                </p>
              )}
              <FundCatalogList
                funds={visibleFunds}
                language={language}
                onSearch={setFundSearch}
                onSelect={selectItem}
                search={fundSearch}
                selectedSymbol={activeFund?.symbol}
                totalFunds={fundsQuery.data.length}
              />
              {activeFund && (
                <FundCatalogDetail
                  key={activeFund.symbol}
                  symbol={activeFund.symbol}
                  language={language}
                />
              )}
              <MarketNewsFeed market={NewsMarket.Funds} />
            </>
          )}
        </ResourceState>
      )}
      {!isFunds && !selectedId && (
        <ResourceState
          className="market-catalog__state"
          error={botsQuery.isError}
          errorMessage={
            botsQuery.data
              ? catalogText(language, 'refreshError')
              : catalogText(language, 'botsError')
          }
          hasData={Boolean(botsQuery.data)}
          loading={botsQuery.isPending}
          loadingMessage={catalogText(language, 'loadingBots')}
          onRetry={() => void botsQuery.refetch()}
        >
          {botsQuery.data && (
            <>
              <p className="market-catalog__source">
                {catalogText(language, 'source')}: {catalogText(language, 'botSource')}
              </p>
              <BotCatalogList bots={botsQuery.data} language={language} onSelect={selectItem} />
            </>
          )}
        </ResourceState>
      )}
    </section>
  )
}

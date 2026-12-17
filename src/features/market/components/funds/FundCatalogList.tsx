import { AppIcon } from '../../../../components/shared/AppIcon'
import { EmptyState } from '../../../../components/shared/EmptyState'
import { formatCatalogCurrency, formatCatalogNumber } from '../../utils/catalog.format'
import { catalogText } from '../../constants/catalog.translations'
import type { MutualFund } from '../../types/catalog.types'

interface FundCatalogListProps {
  funds: MutualFund[]
  language: 'en' | 'ar'
  onSelect: (symbol: string) => void
  onSearch: (value: string) => void
  search: string
  selectedSymbol?: string
  totalFunds: number
}

export function FundCatalogList({
  funds,
  language,
  onSelect,
  onSearch,
  search,
  selectedSymbol,
  totalFunds,
}: FundCatalogListProps) {
  const number = (value: number) => formatCatalogNumber(value, language)
  const currency = (value: number) => formatCatalogCurrency(value, 'SAR', language)

  return (
    <section
      aria-label={catalogText(language, 'fundsTitle')}
      className="market-catalog__fund-picker"
    >
      <label className="market-catalog__fund-search">
        <AppIcon className="market-catalog__search-icon" name="search" size={16} />
        <span className="sr-only">{catalogText(language, 'fundsSearch')}</span>
        <input
          aria-label={catalogText(language, 'fundsSearch')}
          className="market-catalog__search-input"
          onChange={(event) => onSearch(event.target.value)}
          placeholder={catalogText(language, 'fundsSearch')}
          type="search"
          value={search}
        />
      </label>

      {funds.length === 0 ? (
        <EmptyState
          className="market-catalog__empty"
          title={catalogText(language, search.trim() ? 'noFundsMatch' : 'noFunds')}
          icon={<AppIcon name="fund" />}
        />
      ) : (
        <div
          aria-label={catalogText(language, 'fundsTitle')}
          className="market-catalog__fund-strip"
        >
          {funds.map((fund) => {
            const active = fund.symbol === selectedSymbol
            return (
              <button
                aria-pressed={active}
                className={`market-catalog__fund-card${active ? ' is-active' : ''}`}
                key={fund.symbol}
                onClick={() => onSelect(fund.symbol)}
                type="button"
              >
                <span className="market-catalog__fund-card-main">
                  <span className="market-catalog__fund-name">{fund.name}</span>
                  <span className="market-catalog__fund-symbol" dir="ltr">
                    {fund.symbol}
                    {fund.provider ? ` · ${fund.provider}` : ''}
                  </span>
                  <span className="market-catalog__fund-source-tag">
                    {catalogText(language, fund.isMock ? 'sourceIllustrative' : 'sourceBackend')}
                  </span>
                </span>
                <span className="market-catalog__fund-quote">
                  <span className="market-catalog__fund-nav">{currency(fund.nav)}</span>
                  <span
                    className={`market-catalog__fund-change${fund.changePercent < 0 ? ' is-negative' : ' is-positive'}`}
                  >
                    {fund.changePercent > 0 ? '+' : ''}
                    {number(fund.changePercent)}%
                  </span>
                </span>
              </button>
            )
          })}
        </div>
      )}
      {funds.length > 0 && search.trim() && (
        <p className="market-catalog__search-count">
          {catalogText(language, 'fundsSearchCount')
            .replace('{visible}', formatCatalogNumber(funds.length, language, 0))
            .replace('{total}', formatCatalogNumber(totalFunds, language, 0))}
        </p>
      )}
    </section>
  )
}

import { useSearchParams } from 'react-router'
import { useLanguage } from '@/locales/LanguageContext'
import { MarketCatalog } from '../components/layout/MarketCatalog'
import { MarketContent } from '../components/layout/MarketContent'
import { MarketTabs } from '../components/layout/MarketTabs'
import { MarketSection } from '../types/dashboard.types'

export function MarketPage() {
  const { t } = useLanguage()
  const [params, setParams] = useSearchParams()
  const selected = params.get('market')
  const market =
    Object.values(MarketSection).find((section) => section === selected) ?? MarketSection.Saudi
  const selectMarket = (next: MarketSection) => {
    const updated = new URLSearchParams(params)
    updated.set('market', next)
    setParams(updated)
  }

  return (
    <div className="page-content">
      <header>
        <p className="eyebrow">{t('stocks.marketOverview')}</p>
        <h1 className="page-title">{t('stocks.exploreMarkets')}</h1>
        <p className="page-description">{t('stocks.marketDescription')}</p>
      </header>
      <MarketTabs market={market} onChange={selectMarket} />
      {market === MarketSection.Funds || market === MarketSection.Bots ? (
        <MarketCatalog key={market} kind={market} />
      ) : (
        <MarketContent key={market} market={market} />
      )}
    </div>
  )
}

import { AppButton } from '../../../components/shared/AppButton'
import { useLanguage } from '../../../locales/LanguageContext'
import { MARKET_TABS, UPCOMING_MARKET_TABS } from '../constants/market.constants'
import type { Market } from '../types/market.types'

export function MarketTabs({ market, onChange }: { market: Market; onChange: (market: Market) => void }) {
  const { t } = useLanguage()
  return <div aria-label={t('marketSections')} className="market-tabs" role="group">
    {MARKET_TABS.map(({ market: option, label }) => <AppButton aria-pressed={market === option} key={option}
      onClick={() => onChange(option)} type="button">{t(label)}</AppButton>)}
    {UPCOMING_MARKET_TABS.map((label) => <AppButton disabled key={label} title={t('comingSoon')} type="button">{t(label)}</AppButton>)}
  </div>
}

import { AppButton } from '@/components/shared/AppButton'
import { AppIcon } from '@/components/shared/AppIcon'
import { useLanguage } from '@/locales/LanguageContext'
import { MARKET_TABS } from '../../constants/market.constants'
import type { MarketSection } from '../../types/dashboard.types'

export function MarketTabs({
  market,
  onChange,
}: {
  market: MarketSection
  onChange: (market: MarketSection) => void
}) {
  const { t } = useLanguage()
  return (
    <div aria-label={t('stocks.marketSections')} className="market-tabs" role="group">
      {MARKET_TABS.map(({ market: option, label, icon }) => (
        <AppButton
          aria-pressed={market === option}
          key={option}
          onClick={() => onChange(option)}
          type="button"
        >
          <AppIcon name={icon} size={17} />
          {t(label)}
        </AppButton>
      ))}
    </div>
  )
}

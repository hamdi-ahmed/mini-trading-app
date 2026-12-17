import { AppButton } from '@/components/shared/AppButton'
import { AppIcon } from '@/components/shared/AppIcon'
import { useSideMenu } from '@/components/layout/SideMenuContext'
import { useLanguage } from '@/locales/LanguageContext'
import type { Market } from '@/features/market/types/market.types'
import { useWatchlist } from '../hooks/useWatchlist'

export function WatchlistButton({ market, symbol }: { market: Market; symbol: string }) {
  const { t } = useLanguage()
  const { openWatchlist } = useSideMenu()
  const { data } = useWatchlist()
  const watched = data?.items.some((item) => item.symbol === symbol && item.market === market)
  return (
    <AppButton
      type="button"
      className="watchlist-bookmark"
      aria-label={t(watched ? 'watchlist.openSaved' : 'watchlist.addToWatchlist')}
      title={t(watched ? 'watchlist.openSaved' : 'watchlist.addToWatchlist')}
      onClick={() => openWatchlist({ market, symbol })}
    >
      <AppIcon name={watched ? 'bookmarkCheck' : 'bookmark'} size={19} />
    </AppButton>
  )
}

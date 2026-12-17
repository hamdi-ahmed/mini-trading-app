import type { AppIconName } from '../shared/AppIcon'
import type { TranslationKey } from '../../locales/types'
import { routes } from '../../constants/routes'

interface NavigationItem {
  label: TranslationKey
  to?: string
}

interface QuickAction extends NavigationItem {
  icon: AppIconName
}

export const navigationItems: NavigationItem[] = [
  { label: 'shared.dashboard' },
  { label: 'shared.portfolio' },
  { label: 'shared.market', to: routes.market },
  { label: 'shared.discover' },
]

export const quickActions: QuickAction[] = [
  { label: 'shared.trade', icon: 'trade' },
  { label: 'shared.orders', icon: 'orders' },
  { label: 'shared.alerts', icon: 'bell' },
  { label: 'shared.cash', icon: 'cash' },
  { label: 'shared.watchlist', icon: 'star', to: routes.watchlist },
]

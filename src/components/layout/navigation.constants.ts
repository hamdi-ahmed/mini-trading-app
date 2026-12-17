import type { AppIconName } from '../shared/AppIcon'
import type { TranslationKey } from '../../locales/translations'
import { routes } from '../../constants/routes'

interface NavigationItem {
  label: TranslationKey
  to?: string
}

interface QuickAction extends NavigationItem {
  icon: AppIconName
}

export const navigationItems: NavigationItem[] = [
  { label: 'dashboard' },
  { label: 'portfolio' },
  { label: 'market', to: routes.market },
  { label: 'discover' },
]

export const quickActions: QuickAction[] = [
  { label: 'trade', icon: 'trade' },
  { label: 'orders', icon: 'orders' },
  { label: 'alerts', icon: 'bell' },
  { label: 'cash', icon: 'cash' },
  { label: 'watchlist', icon: 'star', to: routes.watchlist },
]

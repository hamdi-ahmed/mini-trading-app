import { Banknote, Bell, ClipboardList, Star, TrendingUpDown } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { TranslationKey } from '../../locales/translations'

interface NavigationItem {
  label: TranslationKey
  to?: string
}

interface QuickAction extends NavigationItem {
  icon: LucideIcon
}

export const navigationItems: NavigationItem[] = [
  { label: 'dashboard' },
  { label: 'portfolio' },
  { label: 'market', to: '/' },
  { label: 'discover' },
]

export const quickActions: QuickAction[] = [
  { label: 'trade', icon: TrendingUpDown },
  { label: 'orders', icon: ClipboardList },
  { label: 'alerts', icon: Bell },
  { label: 'cash', icon: Banknote },
  { label: 'watchlist', icon: Star, to: '/watchlist' },
]

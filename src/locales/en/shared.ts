import type { LocalizationDictionary } from '../types'

const shared = {
  brand: 'Afaq Markets',
  skipToContent: 'Skip to content',
  mainNavigation: 'Main navigation',
  quickActions: 'Quick actions',
  dashboard: 'Dashboard',
  portfolio: 'Portfolio',
  market: 'Market',
  discover: 'Discover',
  trade: 'Trade',
  orders: 'Orders',
  alerts: 'Alerts',
  cash: 'Cash',
  watchlist: 'Watchlist',
  search: 'Search stocks',
  notifications: 'Notifications',
  profile: 'Profile',
  unavailable: 'Not available yet',
  navigationMenu: 'Navigation menu',
  switchLanguage: 'Switch to Arabic',
  languageLabel: 'العربية',
  comingSoon: 'Coming soon',
  pageNotFound: 'Page not found',
  pageNotFoundTitle: "We couldn't find that page",
  pageNotFoundDescription: 'The address may be incorrect or the page may have moved.',
  returnToMarket: 'Return to market',
  retry: 'Try again',
  viewFullscreen: 'View fullscreen',
  exitFullscreen: 'Exit fullscreen',
} as const satisfies LocalizationDictionary

export default shared

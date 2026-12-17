import type { LocalizationDictionary } from '../types'

const watchlist = {
  description: 'Keep the stocks you follow in one place.',
  comingSoon: 'Watchlist coming soon',
  pending: 'Your saved stocks will appear here once the backend is connected.',
} as const satisfies LocalizationDictionary

export default watchlist

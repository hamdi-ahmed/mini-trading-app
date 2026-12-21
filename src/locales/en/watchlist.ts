import type { LocalizationDictionary } from '../types'

const watchlist = {
  title: 'Watchlist',
  description: 'Follow your stocks and market moves.',
  addStock: 'Add stock',
  addToWatchlist: 'Add to watchlist',
  openSaved: 'Open saved stock in watchlist',
  openPage: 'Open watchlist page',
  search: 'Search stocks',
  searchPlaceholder: 'Search by company name or symbol',
  markets: 'Select market',
  curatedSearch: 'Search the displayed Saudi and international stock catalogs.',
  noResults: 'No matching stocks',
  saved: 'Saved',
  empty: 'Your watchlist is empty',
  emptyDescription: 'Add stocks to keep their prices and performance close at hand.',
  loading: 'Loading watchlist...',
  loadError: 'Unable to load your watchlist. Please retry.',
  quotesLoading: 'Loading saved stock prices...',
  quotesError: 'Prices could not be refreshed. Previously loaded prices may be out of date.',
  actionError: 'The change could not be saved. Please try again.',
  duplicate: 'This stock is already in your watchlist.',
  limit: 'Your watchlist can contain up to 30 stocks.',
  identityUnavailable:
    'This server does not support international watchlists yet. Update the backend to enable them.',
  reselectStock:
    'The stock identity is unavailable or has changed. Select the stock again from search.',
  reAddStock: 'Remove and add this stock again to enable international live prices.',
  changed: 'The watchlist has changed. Cancel reordering and refresh before trying again.',
  added: 'Stock added to your watchlist.',
  removed: 'Stock removed from your watchlist.',
  orderSaved: 'Watchlist order saved.',
  addedOn: 'Added on',
  volume: 'Volume',
  manage: 'Manage stock',
  remove: 'Remove',
  reorder: 'Reorder stock',
  reorderTitle: 'Reorder watchlist',
  reorderHelp:
    'Drag stocks, use the move buttons, or focus a handle and press the up/down arrows. Select Done to save.',
  moveUp: 'Move up',
  moveDown: 'Move down',
  cancel: 'Cancel',
  done: 'Done',
  saving: 'Saving...',
} as const satisfies LocalizationDictionary

export default watchlist

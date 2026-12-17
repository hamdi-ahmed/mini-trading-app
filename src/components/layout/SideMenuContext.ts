import { createContext, useContext } from 'react'
import type { WatchlistSelection } from '@/features/watchlist/types/watchlist.types'

export interface WatchlistRequest extends WatchlistSelection {
  id: number
}

interface SideMenuState {
  isOpen: boolean
  request?: WatchlistRequest
  openWatchlist: (selection?: WatchlistSelection) => void
  closeWatchlist: () => void
}

export const SideMenuContext = createContext<SideMenuState | null>(null)

export function useSideMenu() {
  const context = useContext(SideMenuContext)
  if (!context) throw new Error('useSideMenu must be used within SideMenuProvider')
  return context
}

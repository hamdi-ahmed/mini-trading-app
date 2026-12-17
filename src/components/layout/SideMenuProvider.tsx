import { useCallback, useRef, useState, type ReactNode } from 'react'
import type { WatchlistSelection } from '@/features/watchlist/types/watchlist.types'
import { SideMenuContext, type WatchlistRequest } from './SideMenuContext'

export function SideMenuProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false)
  const [request, setRequest] = useState<WatchlistRequest>()
  const requestId = useRef(0)
  const openWatchlist = useCallback((selection?: WatchlistSelection) => {
    setRequest(selection ? { ...selection, id: ++requestId.current } : undefined)
    setIsOpen(true)
  }, [])
  const closeWatchlist = useCallback(() => {
    setIsOpen(false)
    setRequest(undefined)
  }, [])

  return (
    <SideMenuContext.Provider value={{ isOpen, request, openWatchlist, closeWatchlist }}>
      {children}
    </SideMenuContext.Provider>
  )
}

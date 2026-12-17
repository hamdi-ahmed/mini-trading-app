import { useRef, useState } from 'react'
import type { WatchlistItem } from '../types/watchlist.types'
import { moveWatchlistItem } from '../utils/watchlist.utils'

export function useWatchlistOrder(items: WatchlistItem[]) {
  const [draft, setDraft] = useState<WatchlistItem[] | null>(null)
  const dragged = useRef<string | null>(null)
  const beforeDrag = useRef<WatchlistItem[] | null>(null)
  const dropped = useRef(false)
  const displayedItems = draft ?? items

  const move = (symbol: string, target: number) => {
    if (target < 0 || target >= displayedItems.length) return
    setDraft((current) => moveWatchlistItem(current ?? items, symbol, target))
  }
  return {
    draft,
    displayedItems,
    start: () => setDraft(items),
    cancel: () => setDraft(null),
    move,
    dragStart: (symbol: string) => {
      beforeDrag.current = draft
      dropped.current = false
      dragged.current = symbol
      setDraft((current) => current ?? items)
    },
    dragEnter: (symbol: string) => {
      if (dragged.current)
        move(
          dragged.current,
          displayedItems.findIndex((item) => item.symbol === symbol),
        )
    },
    drop: () => {
      dropped.current = true
    },
    dragEnd: () => {
      if (!dropped.current) setDraft(beforeDrag.current)
      dragged.current = null
    },
  }
}

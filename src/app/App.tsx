import { Route, Routes } from 'react-router'
import { AppLayout } from '../components/layout/AppLayout'
import { MarketPage } from '../features/market/MarketPage'
import { WatchlistPage } from '../features/watchlist/WatchlistPage'
import { NotFoundPage } from './NotFoundPage'

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<MarketPage />} />
        <Route path="watchlist" element={<WatchlistPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

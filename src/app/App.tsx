import { Route, Routes } from 'react-router'
import { AppLayout } from '../components/layout/AppLayout'
import { LoginPage } from '../features/auth/components/LoginPage'
import { RequireAuth } from '../features/auth/components/RequireAuth'
import { MarketPage } from '../features/market/MarketPage'
import { NewsDetailsPage } from '../features/market/NewsDetailsPage'
import { StockDetailsPlaceholder } from '../features/market/StockDetailsPlaceholder'
import { WatchlistPage } from '../features/watchlist/WatchlistPage'
import { NotFoundPage } from './NotFoundPage'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<RequireAuth />}>
        <Route element={<AppLayout />}>
          <Route index element={<MarketPage />} />
          <Route path="stocks/:market/:symbol" element={<StockDetailsPlaceholder />} />
          <Route path="news/:id" element={<NewsDetailsPage />} />
          <Route path="watchlist" element={<WatchlistPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  )
}

import type { RouteObject } from 'react-router'
import { AppLayout } from '../components/layout/AppLayout'
import { routes } from '../constants/routes'
import { LoginPage } from '../features/auth/components/LoginPage'
import { RequireAuth } from '../features/auth/components/RequireAuth'
import { MarketPage } from '../features/market/pages/MarketPage'
import { NewsDetailsPage } from '../features/market/pages/NewsDetailsPage'
import { StockDetailsPage } from '../features/market/pages/StockDetailsPage'
import { WatchlistPage } from '../features/watchlist/pages/WatchlistPage'
import { NotFoundPage } from './NotFoundPage'

export const appRoutes: RouteObject[] = [
  { path: routes.login, element: <LoginPage /> },
  {
    element: <RequireAuth />,
    children: [
      {
        path: routes.market,
        element: <AppLayout />,
        children: [
          { index: true, element: <MarketPage /> },
          { path: routes.stockDetails, element: <StockDetailsPage /> },
          { path: routes.newsDetails, element: <NewsDetailsPage /> },
          { path: routes.watchlist, element: <WatchlistPage /> },
          { path: routes.notFound, element: <NotFoundPage /> },
        ],
      },
    ],
  },
]

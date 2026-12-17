import { Star } from 'lucide-react'

export function WatchlistPage() {
  return (
    <div className="page-content">
      <header>
        <p className="eyebrow">Your market</p>
        <h1 className="page-title">Watchlist</h1>
        <p className="page-description">Keep the stocks you follow in one place.</p>
      </header>
      <section aria-labelledby="watchlist-status" className="empty-card">
        <span className="card-icon"><Star aria-hidden="true" size={24} /></span>
        <h2 id="watchlist-status">Watchlist coming soon</h2>
        <p>Your saved stocks will appear here once the backend is connected.</p>
      </section>
    </div>
  )
}

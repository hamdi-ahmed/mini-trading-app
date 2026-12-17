import { ArrowUpRight, Bot, Globe2, Landmark, Wallet } from 'lucide-react'

const sections = [
  { title: 'Saudi market', description: 'Explore Saudi stocks and market activity.', icon: Landmark },
  { title: 'International market', description: 'Follow US stocks and live price updates.', icon: Globe2 },
  { title: 'Mutual funds', description: 'Browse funds and their historical performance.', icon: Wallet },
  { title: 'Trading bots', description: 'Explore available trading bot information.', icon: Bot },
]

export function MarketPage() {
  return (
    <div className="page-content">
      <header>
        <p className="eyebrow">Market overview</p>
        <h1 className="page-title">Explore the markets</h1>
        <p className="page-description">Your starting point for stocks, funds and market insights.</p>
      </header>

      <section aria-labelledby="market-sections-title" className="mt-8">
        <div className="section-heading">
          <div>
            <h2 id="market-sections-title">Market sections</h2>
            <p>These sections will be connected in upcoming steps.</p>
          </div>
          <span className="preview-badge">Coming soon</span>
        </div>
        <div className="market-grid">
          {sections.map(({ title, description, icon: Icon }) => (
            <article className="market-card" key={title}>
              <div className="card-top">
                <span className="card-icon"><Icon aria-hidden="true" size={21} /></span>
                <ArrowUpRight aria-hidden="true" className="card-arrow" size={18} />
              </div>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="market-data-title" className="notice-card">
        <div className="notice-icon"><Globe2 aria-hidden="true" size={20} /></div>
        <div>
          <h2 id="market-data-title">Market data is not connected yet</h2>
          <p>Stock prices, charts and the heatmap will be added in later steps.</p>
        </div>
      </section>
    </div>
  )
}

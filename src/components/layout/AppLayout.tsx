import { ChartNoAxesCombined, Globe2, Star } from 'lucide-react'
import { NavLink, Outlet } from 'react-router'

const navigation = [
  { to: '/', label: 'Market', icon: Globe2, end: true },
  { to: '/watchlist', label: 'Watchlist', icon: Star, end: false },
]

export function AppLayout() {
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <aside className="app-sidebar">
        <div className="brand">
          <span className="brand-icon"><ChartNoAxesCombined aria-hidden="true" size={20} /></span>
          <span><strong>Mini Trading</strong><small>Market dashboard</small></span>
        </div>
        <nav aria-label="Main navigation" className="navigation">
          {navigation.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              className={({ isActive }) => `navigation-link${isActive ? ' navigation-link-active' : ''}`}
              end={end}
              key={to}
              to={to}
            >
              <Icon aria-hidden="true" size={19} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="app-body">
        <header className="app-header">
          <span className="header-label">Mini Trading App</span>
          <span className="header-status">Foundation preview</span>
        </header>
        <main id="main-content" tabIndex={-1}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}

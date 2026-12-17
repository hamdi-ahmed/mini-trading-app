import { useState } from 'react'
import { LOGOKIT_API_KEY } from '@/constants/AppEnvironments'

function StockLogo({ src }: { src: string }) {
  const [failed, setFailed] = useState(false)
  return failed ? null : (
    <img
      alt=""
      loading="lazy"
      referrerPolicy="no-referrer"
      src={src}
      onError={() => setFailed(true)}
    />
  )
}

export function StockAvatar({
  symbol,
  name,
  market,
}: {
  symbol: string
  name: string
  market?: 'SA' | 'US'
}) {
  const ticker = market === 'SA' ? `${symbol}.SR` : symbol
  const logo = LOGOKIT_API_KEY
    ? `https://img.logokit.com/ticker/${encodeURIComponent(ticker)}?token=${encodeURIComponent(LOGOKIT_API_KEY)}&fallback=404`
    : `https://financialmodelingprep.com/image-stock/${encodeURIComponent(ticker)}.png`
  return (
    <span aria-hidden="true" className="stock-avatar" title={name}>
      {name.trim().slice(0, 1).toUpperCase()}
      {market && <StockLogo key={logo} src={logo} />}
    </span>
  )
}

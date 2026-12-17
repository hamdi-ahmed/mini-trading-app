import { useState } from 'react'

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
  market: 'SA' | 'US'
}) {
  const ticker = market === 'SA' ? `${symbol}.SR` : symbol
  const logo = `https://financialmodelingprep.com/image-stock/${encodeURIComponent(ticker)}.png`
  return (
    <span aria-hidden="true" className="stock-avatar" title={name}>
      {name.trim().slice(0, 1).toUpperCase()}
      <StockLogo key={logo} src={logo} />
    </span>
  )
}

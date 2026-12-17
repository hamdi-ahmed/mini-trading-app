// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { LanguageProvider } from '@/locales/LanguageProvider'
import { MarketTicker } from '@/features/market/components/shared/MarketTicker'
import { Market } from '@/features/market/types/market.types'

afterEach(cleanup)

it.each([
  { market: Market.Saudi, symbol: '2222' },
  { market: Market.US, symbol: 'AAPL' },
])(
  'provides a controllable stock marquee in $market without unpriced stocks',
  ({ market, symbol }) => {
    render(
      <LanguageProvider>
        <MarketTicker
          market={market}
          rows={[
            { symbol, name: symbol, price: 100, status: 'Snapshot' },
            { symbol: 'MISSING', name: 'Unavailable stock', status: 'Unavailable' },
          ]}
        />
      </LanguageProvider>,
    )

    const ticker = screen.getByRole('complementary', { name: 'Displayed stock prices' })
    const stocks = within(ticker).getAllByText(symbol)
    expect(stocks).toHaveLength(2)
    expect(stocks[1].closest('[aria-hidden]')?.getAttribute('aria-hidden')).toBe('true')
    expect(stocks[1].closest('[inert]')).toBeTruthy()
    expect(within(ticker).queryByText('MISSING')).toBeNull()
    expect(within(ticker).getByRole('group').tabIndex).toBe(0)

    fireEvent.click(within(ticker).getByRole('button', { name: /Pause scrolling:/ }))
    const resume = within(ticker).getByRole('button', { name: /Resume scrolling:/ })
    expect(resume.getAttribute('aria-pressed')).toBe('true')
    expect(ticker.classList.contains('is-paused')).toBe(true)
    fireEvent.click(resume)
    expect(ticker.classList.contains('is-paused')).toBe(false)
  },
)

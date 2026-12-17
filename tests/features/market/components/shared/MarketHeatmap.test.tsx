// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { MemoryRouter } from 'react-router'
import { LanguageProvider } from '@/locales/LanguageProvider'
import { MarketHeatmap } from '@/features/market/components/shared/MarketHeatmap'

beforeEach(() => {
  Object.defineProperties(HTMLDialogElement.prototype, {
    showModal: {
      configurable: true,
      value() {
        this.open = true
      },
    },
    close: {
      configurable: true,
      value() {
        this.open = false
      },
    },
  })
})

afterEach(() => {
  cleanup()
  Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal')
  Reflect.deleteProperty(HTMLDialogElement.prototype, 'close')
})

it('links heatmap tiles to the correct market and keeps missing changes unknown', () => {
  render(
    <LanguageProvider>
      <MemoryRouter>
        <MarketHeatmap
          market="US"
          rows={[
            { symbol: 'AAPL', name: 'Apple', price: 100, changePercent: 2, status: 'Snapshot' },
            { symbol: 'MSFT', name: 'Microsoft', status: 'Unavailable' },
          ]}
        />
      </MemoryRouter>
    </LanguageProvider>,
  )
  const apple = screen.getByRole('link', { name: /AAPL/ })
  const microsoft = screen.getByRole('link', { name: /MSFT/ })
  expect(apple.getAttribute('href')).toBe('/stocks/US/AAPL')
  expect(apple.textContent).toContain('+2%')
  expect(microsoft.textContent).toContain('Awaiting price')
  expect(microsoft.className).toContain('heatmap-unknown')
  fireEvent.change(screen.getByRole('searchbox', { name: 'Filter displayed stocks' }), {
    target: { value: 'Apple' },
  })
  expect(screen.queryByRole('link', { name: /MSFT/ })).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'View fullscreen: Market heatmap' }))
  const fullscreen = screen.getByRole('dialog', { name: 'Market heatmap' })
  expect(within(fullscreen).getByRole('link', { name: /AAPL/ })).toBeTruthy()
  expect(within(fullscreen).getByRole('searchbox')).toHaveProperty('value', 'Apple')
  fireEvent.click(
    within(fullscreen).getByRole('button', { name: 'Exit fullscreen: Market heatmap' }),
  )
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(document.activeElement).toBe(
    screen.getByRole('button', { name: 'View fullscreen: Market heatmap' }),
  )
  fireEvent.click(screen.getByRole('button', { name: 'View fullscreen: Market heatmap' }))
  fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
  expect(screen.queryByRole('dialog')).toBeNull()
})

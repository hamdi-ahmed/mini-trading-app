// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { LanguageProvider } from '@/locales/LanguageProvider'
import { useLanguage } from '@/locales/LanguageContext'
import { AppButton } from '@/components/shared/AppButton'
import { PriceChart } from '@/features/market/components/shared/PriceChart'

const points = [
  { timestamp: '2026-01-02T10:00:00Z', close: 100, open: 99, high: 102, low: 98 },
  { timestamp: '2026-01-03T11:00:00Z', close: 105, open: 100, high: 106, low: 99 },
]
afterEach(cleanup)

describe('price chart inspection', () => {
  it('shows price/time axes and keyboard-accessible OHLC inspection', () => {
    render(
      <LanguageProvider>
        <PriceChart points={points} label="Stock history" />
      </LanguageProvider>,
    )
    const chart = screen.getByRole('img', { name: 'Stock history' })
    expect(chart.textContent).toContain('Jan 2')
    fireEvent.click(screen.getByRole('button', { name: 'Candles' }))
    fireEvent.focus(chart)
    expect(screen.getByRole('status').textContent).toContain('Price: 105')
    expect(screen.getByRole('status').textContent).toContain('Open: 100')
    fireEvent.keyDown(chart, { key: 'ArrowLeft' })
    expect(screen.getByRole('status').textContent).toContain('Price: 100')
    expect(screen.getByRole('status').querySelector('time')?.dateTime).toBe(points[0].timestamp)
  })

  it('keeps English digits in Arabic labels and does not synthesize candles', () => {
    function ArabicChart() {
      const { toggleLanguage } = useLanguage()
      return (
        <>
          <AppButton onClick={toggleLanguage}>Arabic</AppButton>
          <PriceChart
            points={points.map(({ timestamp, close }) => ({ timestamp, close }))}
            label="History"
          />
        </>
      )
    }
    render(
      <LanguageProvider>
        <ArabicChart />
      </LanguageProvider>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Arabic' }))
    expect(screen.getByRole('button', { name: 'شموع' }).hasAttribute('disabled')).toBe(true)
    fireEvent.focus(screen.getByRole('img', { name: 'History' }))
    const tooltip = within(screen.getByRole('status'))
    expect(tooltip.getByText('السعر: 105')).toBeTruthy()
    expect(screen.getByRole('status').textContent).not.toMatch(/[٠-٩]/)
  })
})

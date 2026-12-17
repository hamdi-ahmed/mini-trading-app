// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { LanguageProvider } from '@/locales/LanguageProvider'
import { NavMarquee } from '@/features/market/components/layout/NavMarquee'

afterEach(cleanup)

it('shows sorted sector changes and supports pausing', () => {
  render(
    <LanguageProvider>
      <NavMarquee
        rows={[
          { sector: 'Technology', changePercent: 2 },
          { sector: 'Financials', changePercent: -1 },
        ]}
      />
    </LanguageProvider>,
  )
  const ticker = screen.getByRole('complementary', { name: 'Saudi demo sector performance ticker' })
  const sectors = within(ticker).getAllByText('Technology')
  expect(sectors[0].parentElement?.textContent).toContain('+2%')
  expect(sectors[1].closest('[aria-hidden]')?.getAttribute('aria-hidden')).toBe('true')
  fireEvent.click(screen.getByRole('button', { name: 'Pause sector ticker' }))
  expect(ticker.classList.contains('is-paused')).toBe(true)
  expect(screen.getByRole('button', { name: 'Resume sector ticker' })).toBeTruthy()
})

// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it } from 'vitest'
import { LanguageProvider } from '../locales/LanguageProvider'
import App from './App'

afterEach(cleanup)

describe('application navigation', () => {
  it('switches language and preserves RTL while navigating to the watchlist', async () => {
    render(<LanguageProvider><MemoryRouter><App /></MemoryRouter></LanguageProvider>)

    fireEvent.click(screen.getByRole('button', { name: 'Switch to Arabic' }))
    await waitFor(() => expect(document.documentElement.dir).toBe('rtl'))
    expect(document.documentElement.lang).toBe('ar')
    expect(screen.getByRole('heading', { name: 'استكشف الأسواق' })).toBeTruthy()

    fireEvent.click(screen.getByRole('link', { name: 'قائمة المتابعة' }))
    expect(screen.getByRole('heading', { name: 'قائمة المتابعة' })).toBeTruthy()
    expect(document.documentElement.dir).toBe('rtl')
  })

  it('closes the mobile menu on navigation and keeps unavailable actions disabled', () => {
    render(<LanguageProvider><MemoryRouter><App /></MemoryRouter></LanguageProvider>)

    const menu = screen.getByRole('button', { name: 'Navigation menu' })
    fireEvent.click(menu)
    expect(menu.getAttribute('aria-expanded')).toBe('true')

    fireEvent.click(screen.getByRole('link', { name: 'Watchlist' }))
    expect(menu.getAttribute('aria-expanded')).toBe('false')
    expect((screen.getByRole('button', { name: 'Trade: Not available yet' }) as HTMLButtonElement).disabled).toBe(true)
  })
})

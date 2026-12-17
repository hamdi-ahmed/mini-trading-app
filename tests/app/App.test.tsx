// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AuthContext } from '@/features/auth/AuthContext'
import { LanguageProvider } from '@/locales/LanguageProvider'
import App from '@/app/App'
import { AppQueryProvider } from '@/app/AppQueryProvider'

afterEach(cleanup)

function renderAuthenticated() {
  const value = {
    status: 'authenticated' as const,
    session: null,
    sessionGeneration: 0,
    message: null,
    signIn: vi.fn(),
    signOut: vi.fn(),
    retry: vi.fn(),
    authorizedRequest: vi.fn(),
  }
  return render(
    <LanguageProvider>
      <MemoryRouter>
        <AuthContext.Provider value={value}>
          <AppQueryProvider>
            <App />
          </AppQueryProvider>
        </AuthContext.Provider>
      </MemoryRouter>
    </LanguageProvider>,
  )
}

describe('application navigation', () => {
  it('switches language and preserves RTL while navigating to the watchlist', async () => {
    renderAuthenticated()

    fireEvent.click(screen.getByRole('button', { name: 'Switch to Arabic' }))
    await waitFor(() => expect(document.documentElement.dir).toBe('rtl'))
    expect(document.documentElement.lang).toBe('ar')
    expect(screen.getByRole('heading', { name: 'استكشف الأسواق' })).toBeTruthy()

    fireEvent.click(screen.getByRole('link', { name: 'قائمة المتابعة' }))
    expect(screen.getByRole('heading', { name: 'قائمة المتابعة' })).toBeTruthy()
    expect(document.documentElement.dir).toBe('rtl')
  })

  it('closes the mobile menu on navigation and keeps unavailable actions disabled', () => {
    renderAuthenticated()

    const menu = screen.getByRole('button', { name: 'Navigation menu' })
    fireEvent.click(menu)
    expect(menu.getAttribute('aria-expanded')).toBe('true')

    fireEvent.click(screen.getByRole('link', { name: 'Watchlist' }))
    expect(menu.getAttribute('aria-expanded')).toBe('false')
    expect(
      (screen.getByRole('button', { name: 'Trade: Not available yet' }) as HTMLButtonElement)
        .disabled,
    ).toBe(true)
  })
})

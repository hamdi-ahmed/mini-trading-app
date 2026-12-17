// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthContext } from '@/features/auth/AuthContext'
import { LanguageProvider } from '@/locales/LanguageProvider'
import App from '@/app/App'
import { AppQueryProvider } from '@/app/AppQueryProvider'

beforeEach(() => {
  vi.stubGlobal('scrollTo', vi.fn())
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

function renderAuthenticated(path = '/') {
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
      <MemoryRouter initialEntries={[path]}>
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
  it('resets page and market navigation instantly, but not chart interactions', () => {
    const previousScrollRestoration = window.history.scrollRestoration
    const view = renderAuthenticated()
    const scrollTo = vi.mocked(window.scrollTo)
    expect(window.history.scrollRestoration).toBe('manual')
    scrollTo.mockClear()

    fireEvent.click(screen.getByRole('button', { name: '1D' }))
    expect(scrollTo).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: 'International market' }))
    expect(scrollTo).toHaveBeenCalledExactlyOnceWith({ top: 0, left: 0, behavior: 'instant' })
    scrollTo.mockClear()

    fireEvent.click(screen.getByRole('button', { name: 'Watchlist' }))
    expect(scrollTo).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('link', { name: 'Open watchlist page' }))
    expect(scrollTo).toHaveBeenCalledExactlyOnceWith({ top: 0, left: 0, behavior: 'instant' })
    view.unmount()
    expect(window.history.scrollRestoration).toBe(previousScrollRestoration)
  })

  it('does not override hash-anchor scrolling', () => {
    renderAuthenticated('/#main-content')
    expect(window.scrollTo).not.toHaveBeenCalled()
  })

  it('switches language and preserves RTL while navigating to the watchlist', async () => {
    renderAuthenticated()

    fireEvent.click(screen.getByRole('button', { name: 'Switch to Arabic' }))
    await waitFor(() => expect(document.documentElement.dir).toBe('rtl'))
    expect(document.documentElement.lang).toBe('ar')
    expect(screen.getByRole('heading', { name: 'استكشف الأسواق' })).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'قائمة المتابعة' }))
    fireEvent.click(screen.getByRole('link', { name: 'فتح صفحة قائمة المتابعة' }))
    expect(screen.getByRole('heading', { name: 'قائمة المتابعة' })).toBeTruthy()
    expect(document.documentElement.dir).toBe('rtl')
  })

  it('closes the mobile menu on navigation and keeps unavailable actions disabled', () => {
    renderAuthenticated()

    const menu = screen.getByRole('button', { name: 'Navigation menu' })
    fireEvent.click(menu)
    expect(menu.getAttribute('aria-expanded')).toBe('true')

    fireEvent.click(screen.getByRole('button', { name: 'Watchlist' }))
    expect(menu.getAttribute('aria-expanded')).toBe('false')
    expect(
      (screen.getByRole('button', { name: 'Trade: Not available yet' }) as HTMLButtonElement)
        .disabled,
    ).toBe(true)
  })
})

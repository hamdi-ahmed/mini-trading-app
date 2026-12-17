// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useState } from 'react'
import { MemoryRouter } from 'react-router'
import { AppButton } from '../../components/shared/AppButton'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../../app/App'
import { LanguageProvider } from '../../locales/LanguageProvider'
import { AuthProvider } from './AuthProvider'
import { useAuth } from './AuthContext'

const user = { id: 'user-1', email: 'demo@example.com', firstName: 'Demo', lastName: 'User' }
const tokens = { accessToken: 'access-token', refreshToken: 'refresh-token', expiresIn: 3600, tokenType: 'Bearer' }
const response = (data: unknown, status = 200) =>
  new Response(JSON.stringify(status === 200 ? { success: true, data } : { success: false }), { status })

function renderApp(path = '/') {
  return render(<LanguageProvider><MemoryRouter initialEntries={[path]}><AuthProvider><App /></AuthProvider></MemoryRouter></LanguageProvider>)
}

function RequestTester() {
  const { status, authorizedRequest, signOut } = useAuth()
  const [result, setResult] = useState('')
  return <><AppButton disabled={status !== 'authenticated'} onClick={() => {
    Promise.all([authorizedRequest('/v1/watchlists'), authorizedRequest('/v1/watchlists')])
      .then(() => setResult('Loaded'), () => setResult('Failed'))
  }} type="button">Load watchlist</AppButton><AppButton onClick={() => void signOut()} type="button">Sign out locally</AppButton><span>{result}</span></>
}

beforeEach(() => {
  sessionStorage.clear()
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('authentication', () => {
  it('protects routes, reports invalid credentials and returns to the requested page after login', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(response(null, 401))
      .mockResolvedValueOnce(response({ ...tokens, user }))
    vi.stubGlobal('fetch', fetchMock)
    renderApp('/watchlist')

    fireEvent.change(await screen.findByLabelText('Email address'), { target: { value: 'demo@example.com' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'wrong-password' } })
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(await screen.findByRole('alert')).toHaveProperty('textContent', 'Email or password is incorrect.')

    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'correct-password' } })
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(await screen.findByRole('heading', { name: 'Watchlist' })).toBeTruthy()
    expect(fetchMock.mock.calls.filter(([url]) => url === '/api/v1/auth/login')).toHaveLength(2)
    expect(sessionStorage.getItem('afaq.auth.session')).toContain('access-token')
  })

  it('refreshes an expired saved session before opening a protected page', async () => {
    sessionStorage.setItem('afaq.auth.session', JSON.stringify({ ...tokens, expiresAt: Date.now() - 1, user }))
    const fetchMock = vi.fn().mockResolvedValue(response({ ...tokens, accessToken: 'renewed-token' }))
    vi.stubGlobal('fetch', fetchMock)
    renderApp()

    expect(await screen.findByRole('heading', { name: 'Explore the markets' })).toBeTruthy()
    expect(fetchMock.mock.calls[0][0]).toBe('/api/v1/auth/refresh')
    expect(sessionStorage.getItem('afaq.auth.session')).toContain('renewed-token')
  })

  it('clears rejected sessions and reports session expiry', async () => {
    sessionStorage.setItem('afaq.auth.session', JSON.stringify({ ...tokens, expiresAt: Date.now() - 1, user }))
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response(null, 401)))
    renderApp()

    expect(await screen.findByRole('alert')).toHaveProperty('textContent', 'Your session has expired. Please sign in again.')
    expect(sessionStorage.getItem('afaq.auth.session')).toBeNull()
  })

  it('lets the user retry a session refresh after a network failure', async () => {
    sessionStorage.setItem('afaq.auth.session', JSON.stringify({ ...tokens, expiresAt: Date.now() - 1, user }))
    const fetchMock = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce(response(tokens))
    vi.stubGlobal('fetch', fetchMock)
    renderApp()

    expect(await screen.findByRole('alert')).toHaveProperty('textContent', 'Unable to restore your session. Check your connection and try again.')
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('heading', { name: 'Explore the markets' })).toBeTruthy()
    expect(fetchMock.mock.calls.filter(([url]) => url === '/api/v1/auth/refresh')).toHaveLength(2)
  })

  it('shares a refresh when concurrent authenticated requests are rejected', async () => {
    sessionStorage.setItem('afaq.auth.session', JSON.stringify({ ...tokens, expiresAt: Date.now() + 60_000, user }))
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(response(null, 401))
      .mockResolvedValueOnce(response(null, 401))
      .mockResolvedValueOnce(response({ ...tokens, accessToken: 'renewed-token' }))
      .mockImplementation(() => Promise.resolve(response([])))
    vi.stubGlobal('fetch', fetchMock)
    render(<AuthProvider><RequestTester /></AuthProvider>)

    fireEvent.click(screen.getByRole('button', { name: 'Load watchlist' }))
    expect(await screen.findByText('Loaded')).toBeTruthy()
    expect(fetchMock).toHaveBeenCalledTimes(5)
    expect(fetchMock.mock.calls.filter(([url]) => url === '/api/v1/auth/refresh')).toHaveLength(1)
    expect((fetchMock.mock.calls[4][1].headers as Headers).get('Authorization')).toBe('Bearer renewed-token')
  })

  it('does not restore a session if sign-out happens during token refresh', async () => {
    sessionStorage.setItem('afaq.auth.session', JSON.stringify({ ...tokens, expiresAt: Date.now() + 60_000, user }))
    let resolveRefresh: (value: Response) => void = () => { throw new Error('Refresh not started') }
    const refreshResponse = new Promise<Response>((resolve) => { resolveRefresh = resolve })
    const fetchMock = vi.fn((url: string) => {
      if (url.endsWith('/refresh')) return refreshResponse
      if (url.endsWith('/logout')) return Promise.resolve(response({ message: 'ok' }))
      return Promise.resolve(response(null, 401))
    })
    vi.stubGlobal('fetch', fetchMock)
    render(<AuthProvider><RequestTester /></AuthProvider>)

    fireEvent.click(screen.getByRole('button', { name: 'Load watchlist' }))
    await waitFor(() => expect(fetchMock.mock.calls.some(([url]) => url.endsWith('/refresh'))).toBe(true))
    fireEvent.click(screen.getByRole('button', { name: 'Sign out locally' }))
    resolveRefresh(response(tokens))
    expect(await screen.findByText('Failed')).toBeTruthy()
    expect(sessionStorage.getItem('afaq.auth.session')).toBeNull()
  })

  it('does not refresh an old session after a late unauthorized response', async () => {
    sessionStorage.setItem('afaq.auth.session', JSON.stringify({ ...tokens, expiresAt: Date.now() + 60_000, user }))
    let resolveRequest: (value: Response) => void = () => { throw new Error('Request not started') }
    const requestResponse = new Promise<Response>((resolve) => { resolveRequest = resolve })
    const fetchMock = vi.fn((url: string) => url.endsWith('/logout')
      ? Promise.resolve(response({ message: 'ok' }))
      : requestResponse)
    vi.stubGlobal('fetch', fetchMock)
    render(<AuthProvider><RequestTester /></AuthProvider>)

    fireEvent.click(screen.getByRole('button', { name: 'Load watchlist' }))
    fireEvent.click(screen.getByRole('button', { name: 'Sign out locally' }))
    resolveRequest(response(null, 401))
    expect(await screen.findByText('Failed')).toBeTruthy()
    expect(fetchMock.mock.calls.some(([url]) => url.endsWith('/refresh'))).toBe(false)
    expect(sessionStorage.getItem('afaq.auth.session')).toBeNull()
  })

  it('signs out locally and reports when the backend logout cannot be confirmed', async () => {
    sessionStorage.setItem('afaq.auth.session', JSON.stringify({ ...tokens, expiresAt: Date.now() + 60_000, user }))
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')))
    renderApp()

    fireEvent.click(await screen.findByRole('button', { name: 'Sign out' }))
    await waitFor(() => expect(sessionStorage.getItem('afaq.auth.session')).toBeNull())
    expect(await screen.findByRole('alert')).toHaveProperty('textContent', 'Signed out on this device, but the backend could not confirm the request.')
  })
})

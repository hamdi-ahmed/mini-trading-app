import { afterEach, describe, expect, it, vi } from 'vitest'
import { apiRequest, apiUrl } from '@/lib/api'

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('backend URLs', () => {
  it('builds direct HTTPS URLs and preserves optional same-origin proxy paths', () => {
    expect(apiUrl('/v1/watchlists', 'https://capital-market-be.fly.dev/api/')).toBe(
      'https://capital-market-be.fly.dev/api/v1/watchlists',
    )
    expect(apiUrl('/v1/news?market=SA', '/api')).toBe('/api/v1/news?market=SA')
  })

  describe('rate-limit responses', () => {
    const now = Date.parse('2026-01-01T00:00:00Z')

    it.each([
      ['90', 90_000],
      [new Date(now + 120_000).toUTCString(), 120_000],
      [undefined, 60_000],
      ['invalid', 60_000],
    ])('preserves a retry deadline for Retry-After %s', async (retryAfter, delay) => {
      vi.spyOn(Date, 'now').mockReturnValue(now)
      vi.stubGlobal(
        'fetch',
        vi.fn().mockResolvedValue(
          new Response(null, {
            status: 429,
            headers: retryAfter ? { 'Retry-After': retryAfter } : undefined,
          }),
        ),
      )
      await expect(apiRequest('/v1/market-data/fundamentals')).rejects.toMatchObject({
        status: 429,
        retryAt: now + delay,
      })
    })
  })

  it.each([
    'http://example.com',
    '//example.com',
    'https://user:password@example.com',
    'https://example.com?token=unsafe',
    'https://example.com#fragment',
  ])('rejects unsafe backend configuration: %s', (base) => {
    expect(() => apiUrl('/v1/watchlists', base)).toThrow()
  })

  it.each([
    '//example.com/v1/watchlists',
    '/\\example.com/watchlists',
    'https://example.com/watchlists',
  ])('rejects paths that can escape the configured backend: %s', (path) => {
    expect(() => apiUrl(path, 'https://capital-market-be.fly.dev')).toThrow()
  })
})

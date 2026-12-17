// @vitest-environment jsdom
import { useQueryClient } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AppQueryProvider } from '@/app/AppQueryProvider'
import { AppButton } from '@/components/shared/AppButton'
import { LanguageProvider } from '@/locales/LanguageProvider'
import { useLanguage } from '@/locales/LanguageContext'
import { AuthContext } from '@/features/auth/AuthContext'
import { NewsDetailsPage } from '@/features/market/pages/NewsDetailsPage'
import { loadNewsDetails } from '@/features/market/services/news.service'
import { MarketNews } from '@/features/market/components/news/MarketNews'
import { NewsImage } from '@/features/market/components/news/NewsImage'

const article = {
  id: 'news-1',
  market: 'US',
  source: 'Demo',
  title: 'Market story',
  summary: 'A market summary.',
  category: 'economy',
  sentiment: 'neutral',
  readMinutes: 3,
  publishedAt: '2026-01-02T10:00:00Z',
  imageUrl: null,
}
const related = {
  ...article,
  id: 'news/2',
  title: 'Related story',
  imageUrl: 'https://example.com/photo.jpg',
}

afterEach(cleanup)

describe('market news', () => {
  it('uses the reference category image as labeled illustration, links cards, and handles failure', () => {
    const retry = vi.fn()
    render(
      <LanguageProvider>
        <MemoryRouter>
          <MarketNews
            articles={[
              { ...article, imageUrl: undefined, category: 'economy', sentiment: 'neutral' },
            ]}
            status="ready"
            error
            onRetry={retry}
          />
        </MemoryRouter>
      </LanguageProvider>,
    )
    const card = screen.getByRole('link', { name: 'Market story' })
    expect(card.getAttribute('href')).toBe('/news/news-1')
    const image = screen.getByRole('img', { name: 'Illustrative image' })
    expect(image.getAttribute('src')).toContain('photo-1519501025264-65ba15a82390')
    expect(screen.getByText('Illustrative image')).toBeTruthy()
    fireEvent.error(image)
    expect(screen.getByRole('img', { name: 'Image unavailable' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(retry).toHaveBeenCalledOnce()
  })

  it.each([
    { market: 'US', back: '/?market=US' },
    { market: 'MF', back: '/?market=funds' },
  ])(
    'shows $market details and related news, retaining cached data after refresh failure',
    async ({ market, back }) => {
      const request = vi
        .fn()
        .mockResolvedValueOnce({
          ...article,
          market,
          highlight: 'Highlights',
          content: ['Article body.'],
          relatedNews: [{ ...related, market }],
        })
        .mockRejectedValue(new Error('offline'))
      const auth = {
        status: 'authenticated' as const,
        session: null,
        sessionGeneration: 0,
        message: null,
        signIn: vi.fn(),
        signOut: vi.fn(),
        retry: vi.fn(),
        authorizedRequest: request,
      }
      function Refresh() {
        const client = useQueryClient()
        return (
          <AppButton
            onClick={() => void client.invalidateQueries({ queryKey: ['market', 'article'] })}
          >
            Refresh
          </AppButton>
        )
      }
      render(
        <LanguageProvider>
          <MemoryRouter initialEntries={['/news/news-1']}>
            <AuthContext.Provider value={auth}>
              <AppQueryProvider>
                <Refresh />
                <Routes>
                  <Route path="/news/:id" element={<NewsDetailsPage />} />
                </Routes>
              </AppQueryProvider>
            </AuthContext.Provider>
          </MemoryRouter>
        </LanguageProvider>,
      )
      expect(await screen.findByText('Article body.')).toBeTruthy()
      expect(screen.getByRole('heading', { name: 'Market story' })).toBeTruthy()
      expect(screen.getByRole('link', { name: 'Back to market' }).getAttribute('href')).toBe(back)
      const relatedSection = screen.getByRole('heading', { name: 'Related news' }).parentElement!
      expect(
        within(relatedSection).getByRole('link', { name: 'Related story' }).getAttribute('href'),
      ).toBe('/news/news%2F2')
      expect(relatedSection.querySelector('img')?.getAttribute('src')).toBe(related.imageUrl)
      fireEvent.click(screen.getByRole('button', { name: 'Refresh' }))
      expect(await screen.findByRole('alert')).toBeTruthy()
      expect(screen.getByText('Article body.')).toBeTruthy()
    },
  )

  it('localizes illustration and metadata with English digits in Arabic', () => {
    function Switch() {
      const { toggleLanguage } = useLanguage()
      return <AppButton onClick={toggleLanguage}>Language</AppButton>
    }
    render(
      <LanguageProvider>
        <MemoryRouter>
          <Switch />
          <MarketNews
            articles={[
              { ...article, imageUrl: undefined, category: 'economy', sentiment: 'neutral' },
            ]}
            status="ready"
            error={false}
            onRetry={() => {}}
          />
        </MemoryRouter>
      </LanguageProvider>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Language' }))
    expect(screen.getByRole('img', { name: 'صورة توضيحية' })).toBeTruthy()
    expect(screen.getByText('الاقتصاد')).toBeTruthy()
    expect(screen.getByText(/2026/)).toBeTruthy()
  })

  it('validates related news rather than displaying invalid backend data', async () => {
    const request = vi.fn().mockResolvedValue({
      ...article,
      highlight: '',
      content: [],
      relatedNews: [{ ...related, market: 'SA' }],
    })
    await expect(
      loadNewsDetails(request, article.id, 'en', new AbortController().signal),
    ).rejects.toThrow('Invalid news article')
  })

  it('resets image failures when the article image changes', () => {
    const view = render(
      <LanguageProvider>
        <NewsImage src="https://example.com/first.jpg" />
      </LanguageProvider>,
    )
    fireEvent.error(view.container.querySelector('img')!)
    expect(screen.getByRole('img', { name: 'Image unavailable' })).toBeTruthy()
    view.rerender(
      <LanguageProvider>
        <NewsImage src="https://example.com/second.jpg" />
      </LanguageProvider>,
    )
    expect(view.container.querySelector('img')?.getAttribute('src')).toBe(
      'https://example.com/second.jpg',
    )
  })

  it('retries an initial details failure', async () => {
    const request = vi
      .fn()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce({ ...article, highlight: '', content: ['Recovered'], relatedNews: [] })
    const auth = {
      status: 'authenticated' as const,
      session: null,
      sessionGeneration: 0,
      message: null,
      signIn: vi.fn(),
      signOut: vi.fn(),
      retry: vi.fn(),
      authorizedRequest: request,
    }
    render(
      <LanguageProvider>
        <MemoryRouter initialEntries={['/news/news-1']}>
          <AuthContext.Provider value={auth}>
            <AppQueryProvider>
              <Routes>
                <Route path="/news/:id" element={<NewsDetailsPage />} />
              </Routes>
            </AppQueryProvider>
          </AuthContext.Provider>
        </MemoryRouter>
      </LanguageProvider>,
    )
    expect(await screen.findByRole('alert')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByText('Recovered')).toBeTruthy()
  })
})

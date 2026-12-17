import { ENDPOINTS } from '../../../constants/endpoints'
import { isRecord, isTimestamp } from '../../../lib/validation'
import type { Language } from '../../../locales/translations'
import { NewsMarket } from '../types/news.types'
import type { AuthenticatedRequest } from '../types/market.types'
import type { NewsArticle, NewsCategory, NewsDetails, NewsSentiment } from '../types/news.types'

const categories: NewsCategory[] = [
  'markets',
  'earnings',
  'economy',
  'corporate',
  'analysis',
  'regulation',
]
const sentiments: NewsSentiment[] = ['positive', 'negative', 'neutral']

function parseArticle(item: unknown, market: NewsMarket): NewsArticle {
  if (
    !isRecord(item) ||
    item.market !== market ||
    typeof item.id !== 'string' ||
    !item.id ||
    typeof item.title !== 'string' ||
    typeof item.summary !== 'string' ||
    typeof item.source !== 'string' ||
    !isTimestamp(item.publishedAt)
  )
    throw new Error('Invalid news article')
  if (
    item.imageUrl != null &&
    (typeof item.imageUrl !== 'string' || !/^https:\/\//.test(item.imageUrl))
  ) {
    throw new Error('Invalid news image URL')
  }
  if (
    (item.category != null && !categories.includes(item.category as NewsCategory)) ||
    (item.sentiment != null && !sentiments.includes(item.sentiment as NewsSentiment)) ||
    (item.readMinutes != null &&
      (typeof item.readMinutes !== 'number' ||
        !Number.isInteger(item.readMinutes) ||
        item.readMinutes < 0))
  ) {
    throw new Error('Invalid news metadata')
  }
  return {
    id: item.id,
    title: item.title,
    summary: item.summary,
    source: item.source,
    publishedAt: item.publishedAt,
    imageUrl: typeof item.imageUrl === 'string' ? item.imageUrl : undefined,
    category: (item.category ?? undefined) as NewsCategory | undefined,
    sentiment: (item.sentiment ?? undefined) as NewsSentiment | undefined,
    readMinutes: (item.readMinutes ?? undefined) as number | undefined,
  }
}

export async function loadMarketNews(
  request: AuthenticatedRequest,
  market: NewsMarket,
  language: Language,
  signal: AbortSignal,
) {
  const params = new URLSearchParams({ market, lang: language, limit: '6' })
  const data = await request(`${ENDPOINTS.news.list}?${params}`, { signal })
  if (!Array.isArray(data)) throw new Error('Invalid news response')
  return data.map((item: unknown) => parseArticle(item, market))
}

export async function loadNewsDetails(
  request: AuthenticatedRequest,
  id: string,
  language: Language,
  signal: AbortSignal,
): Promise<NewsDetails> {
  const data = await request(
    `${ENDPOINTS.news.details(id)}?${new URLSearchParams({ lang: language })}`,
    { signal },
  )
  if (
    !isRecord(data) ||
    (data.market !== NewsMarket.Saudi &&
      data.market !== NewsMarket.US &&
      data.market !== NewsMarket.Funds)
  )
    throw new Error('Invalid news market')
  const { market } = data
  const article = parseArticle(data, market)
  if (
    article.id !== id ||
    !Array.isArray(data.content) ||
    !data.content.every(
      (paragraph: unknown): paragraph is string => typeof paragraph === 'string',
    ) ||
    typeof data.highlight !== 'string' ||
    (data.relatedNews != null && !Array.isArray(data.relatedNews))
  )
    throw new Error('Invalid news details')
  const relatedNews = (data.relatedNews ?? []).map((item: unknown) => parseArticle(item, market))
  return { ...article, market, content: data.content, highlight: data.highlight, relatedNews }
}

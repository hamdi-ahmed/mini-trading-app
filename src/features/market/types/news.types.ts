import { Market } from './market.types'

export const NewsMarket = { ...Market, Funds: 'MF' } as const
export type NewsMarket = (typeof NewsMarket)[keyof typeof NewsMarket]

export type NewsCategory =
  'markets' | 'earnings' | 'economy' | 'corporate' | 'analysis' | 'regulation'
export type NewsSentiment = 'positive' | 'negative' | 'neutral'

export interface NewsArticle {
  imageUrl?: string
  id: string
  title: string
  summary: string
  source: string
  publishedAt: string
  category?: NewsCategory
  sentiment?: NewsSentiment
  readMinutes?: number
}

export interface NewsDetails extends NewsArticle {
  market: NewsMarket
  content: string[]
  highlight: string
  relatedNews: NewsArticle[]
}

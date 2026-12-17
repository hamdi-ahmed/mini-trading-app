import type { Market } from './market.types'

export interface NewsArticle {
  id: string
  title: string
  summary: string
  source: string
  publishedAt: string
}

export interface NewsDetails extends NewsArticle {
  market: Market
  content: string[]
  highlight: string
}

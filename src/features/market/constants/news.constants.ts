import { MarketSection } from '../types/dashboard.types'
import { NewsMarket } from '../types/news.types'
import type { NewsCategory } from '../types/news.types'

export const NEWS_MARKET_SECTIONS: Record<NewsMarket, MarketSection> = {
  [NewsMarket.Saudi]: MarketSection.Saudi,
  [NewsMarket.US]: MarketSection.US,
  [NewsMarket.Funds]: MarketSection.Funds,
}

export const NEWS_IMAGES: Record<NewsCategory, string> = {
  markets:
    'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=900&q=80',
  earnings:
    'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=900&q=80',
  economy:
    'https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=900&q=80',
  corporate:
    'https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=900&q=80',
  analysis:
    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=80',
  regulation:
    'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=900&q=80',
}

import type { LocalizationDictionary } from '../types'

const news = {
  title: 'Market news',
  description: 'Illustrative articles from the backend demo.',
  loading: 'Loading market news...',
  empty: 'No news is available for this market.',
  unavailable: 'Market news is unavailable. Try again.',
  back: 'Back to market',
  illustration: 'Market illustration · No article photo provided',
  imageUnavailable: 'Article image could not be loaded.',
  detailsLoading: 'Loading article...',
  detailsUnavailable: 'The article could not be loaded.',
  article: {
    illustration: 'Illustrative image',
    imageUnavailable: 'Image unavailable',
    related: 'Related news',
    facts: 'Article details',
    source: 'Source',
    published: 'Published',
    readTime: 'Reading time',
    minutes: 'min read',
    categories: {
      markets: 'Markets',
      earnings: 'Earnings',
      economy: 'Economy',
      corporate: 'Corporate',
      analysis: 'Analysis',
      regulation: 'Regulation',
    },
    sentiments: {
      positive: 'Positive',
      negative: 'Negative',
      neutral: 'Neutral',
    },
  },
} as const satisfies LocalizationDictionary

export default news

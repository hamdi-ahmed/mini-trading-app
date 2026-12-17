export const BASE_URL = import.meta.env.VITE_BASE_URL || 'https://capital-market-be.fly.dev/api'
export const MARKET_DATA_GATEWAY_PATH =
  import.meta.env.VITE_MARKET_DATA_GATEWAY_PATH || '/v1/market-data'
export const LOGOKIT_API_KEY = import.meta.env.VITE_LOGOKIT_API_KEY?.trim()

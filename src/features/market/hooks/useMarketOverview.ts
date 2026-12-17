import { useEffect, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'
import { useLanguage } from '../../../locales/LanguageContext'
import { loadMarketChart, loadMarketNews } from '../services/overview.service'
import type { ChartPeriod, ChartPoint, NewsArticle } from '../services/overview.service'
import type { Market } from '../types/market.types'

type Resource<T> = { key: string; status: 'ready' | 'error'; data: T }

export function useMarketOverview(market: Market) {
  const { authorizedRequest } = useAuth()
  const { language } = useLanguage()
  const [period, setPeriod] = useState<ChartPeriod>('1M')
  const [chart, setChart] = useState<Resource<ChartPoint[]> | null>(null)
  const [news, setNews] = useState<Resource<NewsArticle[]> | null>(null)
  const [chartAttempt, setChartAttempt] = useState(0)
  const [newsAttempt, setNewsAttempt] = useState(0)
  const chartKey = `${market}:${period}:${chartAttempt}`
  const newsKey = `${market}:${language}:${newsAttempt}`

  useEffect(() => {
    const controller = new AbortController()
    void loadMarketChart(authorizedRequest, market, period, controller.signal).then(
      (data) => { if (!controller.signal.aborted) setChart({ key: chartKey, status: 'ready', data }) },
      () => { if (!controller.signal.aborted) setChart({ key: chartKey, status: 'error', data: [] }) },
    )
    return () => controller.abort()
  }, [authorizedRequest, market, period, chartKey])

  useEffect(() => {
    const controller = new AbortController()
    void loadMarketNews(authorizedRequest, market, language, controller.signal).then(
      (data) => { if (!controller.signal.aborted) setNews({ key: newsKey, status: 'ready', data }) },
      () => { if (!controller.signal.aborted) setNews({ key: newsKey, status: 'error', data: [] }) },
    )
    return () => controller.abort()
  }, [authorizedRequest, market, language, newsKey])

  return { chart: chart?.key === chartKey ? chart : { status: 'loading' as const, data: [] },
    news: news?.key === newsKey ? news : { status: 'loading' as const, data: [] }, period, setPeriod,
    retryChart: () => setChartAttempt((value) => value + 1),
    retryNews: () => setNewsAttempt((value) => value + 1) }
}

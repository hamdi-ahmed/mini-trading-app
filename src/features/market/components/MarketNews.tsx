import { Newspaper } from 'lucide-react'
import { Link } from 'react-router'
import { EmptyState } from '../../../components/shared/EmptyState'
import { ResourceState } from '../../../components/shared/ResourceState'
import { useLanguage } from '../../../locales/LanguageContext'
import type { NewsArticle } from '../types/news.types'

export function MarketNews({ articles, status, error, onRetry }: {
  articles: NewsArticle[]
  status: 'loading' | 'ready' | 'error'
  error: boolean
  onRetry: () => void
}) {
  const { t, language } = useLanguage()
  const date = new Intl.DateTimeFormat(language === 'ar' ? 'ar-SA' : 'en-US', { dateStyle: 'medium' })
  return (
    <section className="news-section" aria-labelledby="market-news-title">
      <header className="news-header"><span className="news-icon"><Newspaper aria-hidden="true" size={20} /></span>
        <div><h2 id="market-news-title">{t('latestNews')}</h2><p>{t('newsDescription')}</p></div></header>
      <ResourceState className="news-message" loading={status === 'loading'} error={error} hasData={status === 'ready'}
        loadingMessage={t('newsLoading')} errorMessage={t('newsUnavailable')} onRetry={onRetry} />
      {status === 'ready' && articles.length === 0 && <EmptyState className="news-message" title={t('newsEmpty')} />}
      {status === 'ready' && articles.length > 0 && <div className="news-grid">
        {articles.map((article) => <article className="news-card" key={article.id}>
          <div className="news-meta"><span>{article.source}</span><time dateTime={article.publishedAt}>{date.format(new Date(article.publishedAt))}</time></div>
          <h3><Link to={`/news/${encodeURIComponent(article.id)}`}>{article.title}</Link></h3><p>{article.summary}</p>
        </article>)}
      </div>}
    </section>
  )
}

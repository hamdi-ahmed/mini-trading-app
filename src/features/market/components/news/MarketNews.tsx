import { AppIcon } from '../../../../components/shared/AppIcon'
import { EmptyState } from '../../../../components/shared/EmptyState'
import { ResourceState } from '../../../../components/shared/ResourceState'
import { useLanguage } from '../../../../locales/LanguageContext'
import type { NewsArticle } from '../../types/news.types'
import { NewsCard } from './NewsCard'
import './news.css'

export function MarketNews({
  articles,
  status,
  error,
  onRetry,
}: {
  articles: NewsArticle[]
  status: 'loading' | 'ready' | 'error'
  error: boolean
  onRetry: () => void
}) {
  const { t } = useLanguage()
  return (
    <section className="news-section market-news" aria-labelledby="market-news-title">
      <header className="news-header">
        <span className="news-icon">
          <AppIcon name="news" />
        </span>
        <div>
          <h2 id="market-news-title">{t('news.title')}</h2>
          <p>{t('news.description')}</p>
        </div>
      </header>
      <ResourceState
        className="news-message"
        loading={status === 'loading'}
        error={error}
        hasData={status === 'ready'}
        loadingMessage={t('news.loading')}
        errorMessage={t('news.unavailable')}
        onRetry={onRetry}
      />
      {status === 'ready' && articles.length === 0 && (
        <EmptyState className="news-message" title={t('news.empty')} />
      )}
      {status === 'ready' && articles.length > 0 && (
        <div className="market-news__grid">
          {articles.map((article) => (
            <NewsCard key={article.id} article={article} />
          ))}
        </div>
      )}
    </section>
  )
}

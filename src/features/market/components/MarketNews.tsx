import { Newspaper } from 'lucide-react'
import { Link } from 'react-router'
import { AppButton } from '../../../components/shared/AppButton'
import { EmptyState } from '../../../components/shared/EmptyState'
import { useLanguage } from '../../../locales/LanguageContext'
import type { NewsArticle } from '../services/overview.service'

export function MarketNews({ articles, status, onRetry }: {
  articles: NewsArticle[]
  status: 'loading' | 'ready' | 'error'
  onRetry: () => void
}) {
  const { t, language } = useLanguage()
  const date = new Intl.DateTimeFormat(language === 'ar' ? 'ar-SA' : 'en-US', { dateStyle: 'medium' })
  return (
    <section className="news-section" aria-labelledby="market-news-title">
      <header className="news-header"><span className="news-icon"><Newspaper aria-hidden="true" size={20} /></span>
        <div><h2 id="market-news-title">{t('latestNews')}</h2><p>{t('newsDescription')}</p></div></header>
      {status === 'loading' && <p role="status">{t('newsLoading')}</p>}
      {status === 'error' && <div className="news-message"><p role="alert">{t('newsUnavailable')}</p>
        <AppButton className="text-link" onClick={onRetry} type="button">{t('retry')}</AppButton></div>}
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

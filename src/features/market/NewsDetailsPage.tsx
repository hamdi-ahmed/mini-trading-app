import { Link, useParams } from 'react-router'
import { ResourceState } from '../../components/shared/ResourceState'
import { useLanguage } from '../../locales/LanguageContext'
import { useNewsDetails } from './hooks/useNewsDetails'
import { Market } from './types/market.types'

export function NewsDetailsPage() {
  const { id = '' } = useParams()
  const { language, t } = useLanguage()
  const { data: article, isPending, isError, refetch } = useNewsDetails(id)
  const date = new Intl.DateTimeFormat(language === 'ar' ? 'ar-SA' : 'en-US', { dateStyle: 'long' })
  return (
    <div className="page-content news-detail-page">
      <Link className="text-link" to={article?.market === Market.US ? `/?market=${Market.US}` : '/'}>{t('newsBack')}</Link>
      <ResourceState className="overview-placeholder" loading={isPending} error={isError} hasData={Boolean(article)}
        loadingMessage={t('newsDetailsLoading')} errorMessage={t('newsDetailsUnavailable')} onRetry={() => void refetch()} />
      {article && <article className="news-detail">
        <p className="overview-kicker">{t('latestNews')} · {t('newsDescription')}</p>
        <h1>{article.title}</h1>
        <p className="news-detail-meta">{article.source} · <time dateTime={article.publishedAt}>{date.format(new Date(article.publishedAt))}</time></p>
        <p className="news-detail-summary">{article.summary}</p>
        {article.highlight && <blockquote>{article.highlight}</blockquote>}
        {article.content.map((paragraph, index) => <p className="news-detail-paragraph" key={index}>{paragraph}</p>)}
      </article>}
    </div>
  )
}

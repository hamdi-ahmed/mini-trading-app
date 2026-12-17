import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { AppButton } from '../../components/shared/AppButton'
import { useLanguage } from '../../locales/LanguageContext'
import { useAuth } from '../auth/AuthContext'
import { loadNewsDetails } from './services/overview.service'
import type { NewsDetails } from './services/overview.service'

export function NewsDetailsPage() {
  const { id = '' } = useParams()
  const { language, t } = useLanguage()
  const { authorizedRequest } = useAuth()
  const [result, setResult] = useState<{ key: string; article?: NewsDetails; error?: true } | null>(null)
  const [attempt, setAttempt] = useState(0)
  const key = `${id}:${language}:${attempt}`
  const current = result?.key === key ? result : null

  useEffect(() => {
    const controller = new AbortController()
    void loadNewsDetails(authorizedRequest, id, language, controller.signal).then(
      (article) => { if (!controller.signal.aborted) setResult({ key, article }) },
      () => { if (!controller.signal.aborted) setResult({ key, error: true }) },
    )
    return () => controller.abort()
  }, [authorizedRequest, id, language, key])

  const article = current?.article
  const date = new Intl.DateTimeFormat(language === 'ar' ? 'ar-SA' : 'en-US', { dateStyle: 'long' })
  return (
    <div className="page-content news-detail-page">
      <Link className="text-link" to={article?.market === 'US' ? '/?market=US' : '/'}>{t('newsBack')}</Link>
      {!current && <p className="overview-placeholder" role="status">{t('newsDetailsLoading')}</p>}
      {current?.error && <div className="overview-placeholder"><p role="alert">{t('newsDetailsUnavailable')}</p>
        <AppButton className="text-link" onClick={() => setAttempt((value) => value + 1)} type="button">{t('retry')}</AppButton></div>}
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

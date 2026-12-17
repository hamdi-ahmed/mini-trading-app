import { Link } from 'react-router'
import { AppIcon } from '../../../../components/shared/AppIcon'
import { routePaths } from '../../../../constants/routes'
import { useLanguage } from '../../../../locales/LanguageContext'
import type { NewsArticle } from '../../types/news.types'
import { getLocale } from '../../utils/format.utils'
import { NewsImage } from './NewsImage'
import { NEWS_LABELS } from '../../constants/news.constants'

export function NewsCard({
  article,
  compact = false,
}: {
  article: NewsArticle
  compact?: boolean
}) {
  const { language } = useLanguage()
  const labels = NEWS_LABELS[language]
  const date = new Intl.DateTimeFormat(getLocale(language), { dateStyle: 'medium' })
  return (
    <article className={`market-news__card${compact ? ' market-news__card--compact' : ''}`}>
      <NewsImage src={article.imageUrl} category={article.category} />
      <div className="market-news__card-content">
        <div className="market-news__source">
          <span aria-hidden="true">{article.source.slice(0, 2).toUpperCase()}</span>
          <strong>{article.source}</strong>
        </div>
        <h3>
          <Link to={routePaths.newsDetails(article.id)}>{article.title}</Link>
        </h3>
        {!compact && <p>{article.summary}</p>}
        <div className="market-news__card-meta">
          {article.category && (
            <span className="market-news__badge">{labels.categories[article.category]}</span>
          )}
          {article.sentiment && (
            <span className={`market-news__sentiment market-news__sentiment--${article.sentiment}`}>
              {labels.sentiments[article.sentiment]}
            </span>
          )}
          <time dateTime={article.publishedAt}>{date.format(new Date(article.publishedAt))}</time>
          <AppIcon className="market-news__arrow" name="arrow" size={15} />
        </div>
      </div>
    </article>
  )
}

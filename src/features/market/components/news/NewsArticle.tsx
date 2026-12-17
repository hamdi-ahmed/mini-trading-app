import { useLanguage } from '../../../../locales/LanguageContext'
import type { NewsDetails } from '../../types/news.types'
import { getLocale } from '../../utils/format.utils'
import { NewsCard } from './NewsCard'
import { NewsImage } from './NewsImage'
import { NEWS_LABELS } from '../../constants/news.constants'

export function NewsArticle({ article }: { article: NewsDetails }) {
  const { language } = useLanguage()
  const labels = NEWS_LABELS[language]
  const date = new Intl.DateTimeFormat(getLocale(language), {
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(new Date(article.publishedAt))
  return (
    <article className="market-news-detail">
      <header className="market-news-detail__hero">
        <NewsImage src={article.imageUrl} category={article.category} />
        <div className="market-news-detail__hero-content">
          <div className="market-news-detail__tags">
            {article.category && (
              <span className="market-news__badge">{labels.categories[article.category]}</span>
            )}
            {article.sentiment && (
              <span className="market-news__badge">{labels.sentiments[article.sentiment]}</span>
            )}
          </div>
          <h1>{article.title}</h1>
          <p>{article.summary}</p>
        </div>
      </header>
      <div className="market-news-detail__meta">
        <div className="market-news__source">
          <span aria-hidden="true">{article.source.slice(0, 2).toUpperCase()}</span>
          <strong>{article.source}</strong>
        </div>
        <time dateTime={article.publishedAt}>{date}</time>
        {article.readMinutes != null && (
          <span>
            <bdi>{article.readMinutes}</bdi> {labels.minutes}
          </span>
        )}
      </div>
      <div className="market-news-detail__columns">
        <div className="market-news-detail__body">
          {article.highlight && <blockquote>{article.highlight}</blockquote>}
          {article.content.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
        <aside className="market-news-detail__sidebar">
          <section className="market-news-detail__facts">
            <h2>{labels.facts}</h2>
            <dl>
              <div>
                <dt>{labels.source}</dt>
                <dd>{article.source}</dd>
              </div>
              <div>
                <dt>{labels.published}</dt>
                <dd>
                  <time dateTime={article.publishedAt}>{date}</time>
                </dd>
              </div>
              {article.readMinutes != null && (
                <div>
                  <dt>{labels.readTime}</dt>
                  <dd>
                    <bdi>{article.readMinutes}</bdi> {labels.minutes}
                  </dd>
                </div>
              )}
            </dl>
          </section>
          {article.relatedNews.length > 0 && (
            <section className="market-news-detail__related">
              <h2>{labels.related}</h2>
              <div>
                {article.relatedNews.map((related) => (
                  <NewsCard key={related.id} article={related} compact />
                ))}
              </div>
            </section>
          )}
        </aside>
      </div>
    </article>
  )
}

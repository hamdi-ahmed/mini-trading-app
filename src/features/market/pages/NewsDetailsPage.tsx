import { useParams } from 'react-router'
import { BackLink } from '../../../components/shared/BackLink'
import { ResourceState } from '../../../components/shared/ResourceState'
import { routePaths } from '../../../constants/routes'
import { useLanguage } from '../../../locales/LanguageContext'
import { NewsArticle } from '../components/news/NewsArticle'
import '../components/news/news.css'
import { useNewsDetails } from '../hooks/useNewsDetails'
import { NEWS_MARKET_SECTIONS } from '../constants/news.constants'

export function NewsDetailsPage() {
  const { id = '' } = useParams()
  const { t } = useLanguage()
  const { data: article, isPending, isError, refetch } = useNewsDetails(id)
  return (
    <div className="page-content market-news-detail-page">
      <BackLink
        to={routePaths.market(article ? NEWS_MARKET_SECTIONS[article.market] : undefined)}
        title={t('news.back')}
      />
      <ResourceState
        className="news-message"
        loading={isPending}
        error={isError}
        hasData={Boolean(article)}
        loadingMessage={t('news.detailsLoading')}
        errorMessage={t('news.detailsUnavailable')}
        onRetry={() => void refetch()}
      />
      {article && <NewsArticle article={article} />}
    </div>
  )
}

import { useState } from 'react'
import { getMessages } from '@/locales/i18n'
import { AppIcon } from '../../../../components/shared/AppIcon'
import { useLanguage } from '../../../../locales/LanguageContext'
import type { NewsCategory } from '../../types/news.types'
import { NEWS_IMAGES } from '../../constants/news.constants'
import './news.css'

function ImageContent({ src, illustrative }: { src: string; illustrative: boolean }) {
  const [failed, setFailed] = useState(false)
  const { language } = useLanguage()
  const labels = getMessages(language).news.article
  return (
    <>
      {failed ? (
        <div className="market-news__image-error" role="img" aria-label={labels.imageUnavailable}>
          <AppIcon name="news" size={32} />
          <span>{labels.imageUnavailable}</span>
        </div>
      ) : (
        <img
          src={src}
          alt={illustrative ? labels.illustration : ''}
          loading="lazy"
          onError={() => setFailed(true)}
        />
      )}
      {!failed && illustrative && <figcaption>{labels.illustration}</figcaption>}
    </>
  )
}

export function NewsImage({ src, category }: { src?: string; category?: NewsCategory }) {
  const image = src || NEWS_IMAGES[category ?? 'markets']
  return (
    <figure className="market-news__image">
      <ImageContent key={image} src={image} illustrative={!src} />
    </figure>
  )
}

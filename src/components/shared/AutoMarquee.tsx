import { useState } from 'react'
import type { ReactNode } from 'react'
import { useElementWidth } from '@/hooks/useElementWidth'
import { useLanguage } from '@/locales/LanguageContext'
import { AppButton } from './AppButton'
import { AppIcon } from './AppIcon'

const MARQUEE_PIXELS_PER_SECOND = 40

export function AutoMarquee({
  children,
  label,
  className = '',
  title,
}: {
  children: ReactNode
  label: string
  className?: string
  title?: string
}) {
  const { t } = useLanguage()
  const [paused, setPaused] = useState(false)
  const { ref, width } = useElementWidth<HTMLDivElement>(2200)

  return (
    <aside
      className={`auto-marquee ${className}${paused ? ' is-paused' : ''}`}
      aria-label={label}
      title={title}
    >
      <div className="auto-marquee-viewport" role="group" aria-label={label} tabIndex={0}>
        <div
          className="auto-marquee-track"
          style={{ animationDuration: `${width / MARQUEE_PIXELS_PER_SECOND}s` }}
        >
          {[false, true].map((duplicate) => (
            <div
              className="auto-marquee-group"
              key={String(duplicate)}
              ref={duplicate ? undefined : ref}
              aria-hidden={duplicate || undefined}
              inert={duplicate || undefined}
            >
              {children}
            </div>
          ))}
        </div>
      </div>
      <AppButton
        className="auto-marquee-toggle icon-button"
        aria-label={t(paused ? 'shared.resumeScrolling' : 'shared.pauseScrolling', { label })}
        aria-pressed={paused}
        onClick={() => setPaused((value) => !value)}
      >
        <AppIcon name={paused ? 'play' : 'pause'} size={15} />
      </AppButton>
    </aside>
  )
}

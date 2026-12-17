import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useLanguage } from '../../locales/LanguageContext'
import { AppButton } from './AppButton'
import { AppIcon } from './AppIcon'
import './fullscreen-panel.css'

interface FullscreenPanelProps {
  title: string
  icon?: ReactNode
  description?: string
  actions?: ReactNode
  headingId: string
  children: ReactNode
}

export function FullscreenPanel({
  title,
  icon,
  description,
  actions,
  headingId,
  children,
}: FullscreenPanelProps) {
  const { t } = useLanguage()
  const [expanded, setExpanded] = useState(false)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const restoreFocus = useRef(false)

  useEffect(() => {
    if (!expanded) {
      if (restoreFocus.current) triggerRef.current?.focus()
      return
    }
    const dialog = dialogRef.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [expanded])

  const toggle = () => {
    restoreFocus.current = true
    setExpanded((value) => !value)
  }
  const panel = (
    <section className="dashboard-panel fullscreen-panel" aria-labelledby={headingId}>
      <header className="overview-section-header">
        <div>
          <h2 id={headingId}>
            {icon}
            {title}
          </h2>
          {description && <p>{description}</p>}
        </div>
        <div className="fullscreen-panel-actions">
          {actions}
          <AppButton
            ref={expanded ? undefined : triggerRef}
            className="icon-button"
            aria-label={`${t(expanded ? 'shared.exitFullscreen' : 'shared.viewFullscreen')}: ${title}`}
            onClick={toggle}
          >
            <AppIcon name={expanded ? 'collapse' : 'expand'} size={18} />
          </AppButton>
        </div>
      </header>
      {children}
    </section>
  )

  return expanded ? (
    <dialog
      className="fullscreen-panel-dialog"
      ref={dialogRef}
      aria-labelledby={headingId}
      onClose={() => setExpanded(false)}
      onCancel={() => setExpanded(false)}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.preventDefault()
          setExpanded(false)
        }
      }}
    >
      {panel}
    </dialog>
  ) : (
    panel
  )
}

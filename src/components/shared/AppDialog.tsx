import { useEffect, useRef, type ReactNode, type RefObject } from 'react'
import { useLanguage } from '@/locales/LanguageContext'
import { AppButton } from './AppButton'
import { AppIcon } from './AppIcon'

export function AppDialog({
  title,
  onClose,
  initialFocusRef,
  children,
}: {
  title: string
  onClose: () => void
  initialFocusRef?: RefObject<HTMLElement | null>
  children: ReactNode
}) {
  const { t, language } = useLanguage()
  const dialogRef = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = dialogRef.current
    const previousOverflow = document.body.style.overflow
    dialog?.showModal()
    initialFocusRef?.current?.focus()
    document.body.style.overflow = 'hidden'
    return () => {
      dialog?.close()
      document.body.style.overflow = previousOverflow
    }
  }, [initialFocusRef])
  return (
    <dialog
      ref={dialogRef}
      className="app-dialog"
      aria-label={title}
      dir={language === 'ar' ? 'rtl' : 'ltr'}
      onKeyDown={(event) => {
        if (event.key === 'Escape') event.stopPropagation()
      }}
      onCancel={(event) => {
        event.preventDefault()
        event.stopPropagation()
        onClose()
      }}
    >
      <header className="app-dialog-header">
        <h2>{title}</h2>
        <AppButton
          className="icon-button"
          aria-label={t('shared.close')}
          onClick={onClose}
          type="button"
        >
          <AppIcon name="close" />
        </AppButton>
      </header>
      {children}
    </dialog>
  )
}

import type { ReactNode } from 'react'
import { useLanguage } from '../../locales/LanguageContext'
import { AppButton } from './AppButton'

interface ResourceStateProps {
  loading: boolean
  error: boolean
  hasData: boolean
  loadingMessage: string
  errorMessage: string
  onRetry: () => void
  className?: string
  children?: ReactNode
}

export function ResourceState({
  loading,
  error,
  hasData,
  loadingMessage,
  errorMessage,
  onRetry,
  className,
  children,
}: ResourceStateProps) {
  const { t } = useLanguage()
  return (
    <>
      {loading && !hasData && (
        <p className={className} role="status">
          {loadingMessage}
        </p>
      )}
      {error && (
        <div className={className} role="alert">
          {errorMessage}{' '}
          <AppButton className="text-link" onClick={onRetry} type="button">
            {t('shared.retry')}
          </AppButton>
        </div>
      )}
      {hasData && children}
    </>
  )
}

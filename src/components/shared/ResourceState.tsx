import { useEffect, useState, type ReactNode } from 'react'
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
  retryAt?: number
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
  retryAt,
}: ResourceStateProps) {
  const { t } = useLanguage()
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    if (retryAt === undefined) return
    const timer = setTimeout(() => setNow(Date.now()), Math.max(0, retryAt - Date.now()))
    return () => clearTimeout(timer)
  }, [retryAt])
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
          <AppButton
            className="text-link"
            onClick={onRetry}
            type="button"
            disabled={retryAt !== undefined && retryAt > Math.max(now, Date.now())}
          >
            {t('shared.retry')}
          </AppButton>
        </div>
      )}
      {hasData && children}
    </>
  )
}

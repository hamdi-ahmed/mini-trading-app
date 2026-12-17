import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { useLanguage } from '@/locales/LanguageContext'
import { AppButton } from './AppButton'
import { AppIcon } from './AppIcon'
import { ToastContext, TOAST_DURATION_MS, type ToastVariant } from './ToastContext'

interface Toast {
  id: number
  message: string
  variant: ToastVariant
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const { t } = useLanguage()
  const [toasts, setToasts] = useState<Toast[]>([])
  const nextId = useRef(0)
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>())
  const dismiss = useCallback((id: number) => {
    clearTimeout(timers.current.get(id))
    timers.current.delete(id)
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])
  const showToast = useCallback(
    (message: string, variant: ToastVariant = 'success') => {
      const id = ++nextId.current
      setToasts((current) => [...current, { id, message, variant }])
      timers.current.set(
        id,
        setTimeout(() => dismiss(id), TOAST_DURATION_MS),
      )
    },
    [dismiss],
  )
  useEffect(() => {
    const activeTimers = timers.current
    return () => {
      activeTimers.forEach(clearTimeout)
      activeTimers.clear()
    }
  }, [])
  return (
    <ToastContext.Provider value={showToast}>
      {children}
      <div className="toast-list">
        {toasts.map(({ id, message, variant }) => (
          <div
            key={id}
            role={variant === 'error' ? 'alert' : 'status'}
            className={`app-toast app-toast--${variant}`}
          >
            <AppIcon name={variant === 'success' ? 'check' : 'alert'} size={20} />
            <p>{message}</p>
            <AppButton
              type="button"
              className="icon-button"
              aria-label={`${t('shared.close')}: ${message}`}
              onClick={() => dismiss(id)}
            >
              <AppIcon name="close" size={16} />
            </AppButton>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

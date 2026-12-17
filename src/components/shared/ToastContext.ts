import { createContext, useContext } from 'react'

export type ToastVariant = 'success' | 'error'
export const TOAST_DURATION_MS = 4_000
export const ToastContext = createContext<
  ((message: string, variant?: ToastVariant) => void) | null
>(null)

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) throw new Error('useToast must be used within ToastProvider')
  return context
}

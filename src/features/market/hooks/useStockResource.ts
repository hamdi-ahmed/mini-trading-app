import { useEffect, useState } from 'react'

type Result<T> = { key: string; status: 'ready'; data: T } | { key: string; status: 'error' }

export function useStockResource<T>(key: string, load: (signal: AbortSignal) => Promise<T>) {
  const [result, setResult] = useState<Result<T> | null>(null)
  const [attempt, setAttempt] = useState(0)
  const resourceKey = `${key}:${attempt}`
  useEffect(() => {
    const controller = new AbortController()
    void load(controller.signal).then(
      (data) => { if (!controller.signal.aborted) setResult({ key: resourceKey, status: 'ready', data }) },
      () => { if (!controller.signal.aborted) setResult({ key: resourceKey, status: 'error' }) },
    )
    return () => controller.abort()
  }, [resourceKey, load])
  return { result: result?.key === resourceKey ? result : { status: 'loading' as const },
    retry: () => setAttempt((value) => value + 1) }
}

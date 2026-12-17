import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState } from 'react'
import type { ReactNode } from 'react'
import { useAuth } from '../features/auth/AuthContext'

function SessionQueryProvider({ children }: { children: ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } },
      }),
  )

  return <QueryClientProvider client={client}>{children}</QueryClientProvider>
}

export function AppQueryProvider({ children }: { children: ReactNode }) {
  const { session, sessionGeneration } = useAuth()
  return (
    <SessionQueryProvider key={`${session?.user.id ?? 'anonymous'}:${sessionGeneration}`}>
      {children}
    </SessionQueryProvider>
  )
}

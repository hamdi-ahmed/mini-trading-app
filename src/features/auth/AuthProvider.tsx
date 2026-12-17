import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { ApiError, apiRequest } from '../../lib/api'
import { ENDPOINTS } from '../../constants/endpoints'
import { AuthContext } from './AuthContext'
import * as authService from './services/auth.service'
import type { AuthSession, AuthStatus } from './types/auth.types'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [initial] = useState(() => {
    try {
      const session = authService.readSession()
      const status: AuthStatus = !session
        ? 'anonymous'
        : session.expiresAt > Date.now()
          ? 'authenticated'
          : 'loading'
      return { session, status, message: null }
    } catch {
      return { session: null, status: 'anonymous' as const, message: 'invalidSession' as const }
    }
  })
  const [status, setStatus] = useState<AuthStatus>(initial.status)
  const [session, setSession] = useState<AuthSession | null>(initial.session)
  const [sessionGeneration, setSessionGeneration] = useState(0)
  const [message, setMessage] = useState<
    'expired' | 'invalidSession' | 'signOutUnconfirmed' | null
  >(initial.message)
  const [attempt, setAttempt] = useState(0)
  const sessionRef = useRef<AuthSession | null>(initial.session)
  const generation = useRef(0)
  const refreshRef = useRef<Promise<AuthSession> | null>(null)
  const sessionController = useRef(new AbortController())

  const save = useCallback((next: AuthSession | null) => {
    authService.writeSession(next)
    sessionRef.current = next
    setSession(next)
    setStatus(next ? 'authenticated' : 'anonymous')
  }, [])

  const refresh = useCallback(
    (current: AuthSession) => {
      if (refreshRef.current) return refreshRef.current
      const started = generation.current
      const pending = authService
        .refresh(current)
        .then((next) => {
          if (started !== generation.current) throw new Error('Session changed during refresh')
          save(next)
          return next
        })
        .finally(() => {
          if (refreshRef.current === pending) refreshRef.current = null
        })
      refreshRef.current = pending
      return pending
    },
    [save],
  )

  const handleRefreshError = useCallback(
    (error: unknown) => {
      if (error instanceof ApiError && error.status === 401) {
        sessionController.current.abort()
        sessionController.current = new AbortController()
        generation.current += 1
        setSessionGeneration(generation.current)
        save(null)
        setMessage('expired')
      } else {
        setStatus('unavailable')
      }
    },
    [save],
  )

  useEffect(() => {
    let active = true
    const stored = sessionRef.current
    if (stored && stored.expiresAt <= Date.now()) {
      refresh(stored).catch((error: unknown) => {
        if (active) handleRefreshError(error)
      })
    }
    return () => {
      active = false
    }
  }, [attempt, handleRefreshError, refresh])

  const signIn = useCallback(
    async (email: string, password: string) => {
      const next = await authService.login(email, password)
      sessionController.current.abort()
      sessionController.current = new AbortController()
      generation.current += 1
      setSessionGeneration(generation.current)
      refreshRef.current = null
      setMessage(null)
      save(next)
    },
    [save],
  )

  const authorizedRequest = useCallback(
    async (path: string, init: RequestInit = {}) => {
      let current = sessionRef.current
      if (!current) throw new ApiError('No active session', 401)
      const started = generation.current
      const requestSignal = init.signal
        ? AbortSignal.any([init.signal, sessionController.current.signal])
        : sessionController.current.signal
      const ensureCurrent = () => {
        if (started !== generation.current) throw new Error('Session changed during request')
      }
      const run = (token: string) => {
        const headers = new Headers(init.headers)
        headers.set('Authorization', `Bearer ${token}`)
        return apiRequest(path, { ...init, headers, signal: requestSignal })
      }
      try {
        if (current.expiresAt <= Date.now()) current = await refresh(current)
        try {
          const result = await run(current.accessToken)
          ensureCurrent()
          return result
        } catch (error) {
          if (!(error instanceof ApiError) || error.status !== 401) throw error
          ensureCurrent()
          const renewed = await refresh(current)
          const result = await run(renewed.accessToken)
          ensureCurrent()
          return result
        }
      } catch (error) {
        if (started === generation.current && error instanceof ApiError && error.status === 401)
          handleRefreshError(error)
        throw error
      }
    },
    [handleRefreshError, refresh],
  )

  const signOut = useCallback(async () => {
    const current = sessionRef.current
    sessionController.current.abort()
    sessionController.current = new AbortController()
    generation.current += 1
    setSessionGeneration(generation.current)
    refreshRef.current = null
    const started = generation.current
    setMessage(null)
    save(null)
    if (!current) return
    try {
      await apiRequest(ENDPOINTS.auth.logout, {
        method: 'POST',
        headers: { Authorization: `Bearer ${current.accessToken}` },
      })
    } catch {
      if (started === generation.current) setMessage('signOutUnconfirmed')
    }
  }, [save])

  const retry = useCallback(() => {
    setStatus('loading')
    setAttempt((current) => current + 1)
  }, [])
  const value = useMemo(
    () => ({
      status,
      session,
      sessionGeneration,
      message,
      signIn,
      signOut,
      retry,
      authorizedRequest,
    }),
    [status, session, sessionGeneration, message, signIn, signOut, retry, authorizedRequest],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

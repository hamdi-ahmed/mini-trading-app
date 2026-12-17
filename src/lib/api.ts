import { BASE_URL } from '@/constants/AppEnvironments'

const DEFAULT_RATE_LIMIT_MS = 60_000

export class ApiError extends Error {
  readonly status?: number
  readonly retryAt?: number

  constructor(message: string, status?: number, retryAt?: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.retryAt = retryAt ?? (status === 429 ? Date.now() + DEFAULT_RATE_LIMIT_MS : undefined)
  }
}

export function apiUrl(path: string, base = BASE_URL) {
  if (!path.startsWith('/') || path.startsWith('//') || path.includes('\\') || path.includes('#')) {
    throw new ApiError('API path must start with a single slash')
  }
  if (/^\/(?!\/)[a-zA-Z0-9/_-]*$/.test(base)) return `${base.replace(/\/$/, '')}${path}`
  let url: URL
  try {
    url = new URL(base)
  } catch {
    throw new ApiError('VITE_BASE_URL must be an HTTPS URL or same-origin path')
  }
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) {
    throw new ApiError('VITE_BASE_URL must be an HTTPS URL without credentials, query or fragment')
  }
  return `${url.href.replace(/\/$/, '')}${path}`
}

export async function apiRequest(path: string, init: RequestInit = {}): Promise<unknown> {
  let response: Response
  try {
    const timeout = AbortSignal.timeout(10_000)
    const signal = init.signal ? AbortSignal.any([init.signal, timeout]) : timeout
    response = await fetch(apiUrl(path), { ...init, signal })
  } catch (error) {
    if (error instanceof ApiError) throw error
    throw new ApiError('Unable to connect to the backend')
  }

  if (!response.ok) {
    const retryAfter = response.headers.get('Retry-After')
    const seconds = retryAfter?.trim() ? Number(retryAfter) : NaN
    const retryAt =
      Number.isFinite(seconds) && seconds >= 0
        ? Date.now() + seconds * 1_000
        : Date.parse(retryAfter ?? '')
    throw new ApiError(
      'Backend request failed',
      response.status,
      response.status === 429 && Number.isFinite(retryAt) && retryAt > Date.now()
        ? retryAt
        : undefined,
    )
  }

  let body: unknown
  try {
    body = await response.json()
  } catch {
    throw new ApiError('Backend returned invalid JSON', response.status)
  }
  if (
    !body ||
    typeof body !== 'object' ||
    !('success' in body) ||
    body.success !== true ||
    !('data' in body)
  ) {
    throw new ApiError('Backend returned an invalid response', response.status)
  }
  return body.data
}

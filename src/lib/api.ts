import { BASE_URL } from '@/constants/AppEnvironments'

export class ApiError extends Error {
  readonly status?: number

  constructor(message: string, status?: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

const configuredBase = BASE_URL

function apiUrl(path: string) {
  if (!/^\/(?!\/)[a-zA-Z0-9/_-]*$/.test(configuredBase)) {
    throw new ApiError('VITE_BASE_URL must be a same-origin path')
  }
  if (!path.startsWith('/') || path.startsWith('//')) {
    throw new ApiError('API path must start with a single slash')
  }
  return `${configuredBase.replace(/\/$/, '')}${path}`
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

  if (!response.ok) throw new ApiError('Backend request failed', response.status)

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

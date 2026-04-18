import { ApiError, isProblemDetails } from './errors'
import type { ProblemDetails } from './errors'
import type { ApiRequestOptions } from './types'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000'

type TokenGetter = () => Promise<string>
type OnUnauthorized = () => void

let _getAccessToken: TokenGetter | null = null
let _onUnauthorized: OnUnauthorized | null = null

export function configureApiClient(opts: {
  getAccessToken: TokenGetter
  onUnauthorized: OnUnauthorized
}) {
  _getAccessToken = opts.getAccessToken
  _onUnauthorized = opts.onUnauthorized
}

function generateCorrelationId(): string {
  return crypto.randomUUID()
}

export async function apiFetch<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const { skipAuth, ...init } = options

  const headers = new Headers(init.headers)
  headers.set('Content-Type', 'application/json')
  headers.set('X-Correlation-Id', generateCorrelationId())

  if (!skipAuth && _getAccessToken) {
    try {
      const token = await _getAccessToken()
      headers.set('Authorization', `Bearer ${token}`)
    } catch {
      // Token unavailable; proceed without auth header
    }
  }

  const url = path.startsWith('http') ? path : `${API_BASE_URL}${path}`

  const response = await fetch(url, {
    ...init,
    headers,
  })

  if (!response.ok) {
    if (response.status === 401 && _onUnauthorized) {
      _onUnauthorized()
    }

    let problem: ProblemDetails = {
      status: response.status,
      title: response.statusText,
    }

    try {
      const body: unknown = await response.json()
      if (isProblemDetails(body)) {
        problem = body
      }
    } catch {
      // Response body is not JSON
    }

    throw new ApiError(problem, response.status)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return response.json() as Promise<T>
}

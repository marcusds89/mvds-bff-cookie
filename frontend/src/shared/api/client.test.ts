import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { apiFetch, configureApiClient } from './client'
import { ApiError } from './errors'

const fetchMock = vi.fn()
const getAccessToken = vi.fn(async () => 'test-token-abc')
const onUnauthorized = vi.fn()

beforeEach(() => {
  fetchMock.mockReset()
  getAccessToken.mockClear()
  onUnauthorized.mockClear()

  globalThis.fetch = fetchMock as unknown as typeof fetch

  configureApiClient({
    getAccessToken,
    onUnauthorized,
  })
})

afterEach(() => {
  vi.restoreAllMocks()
})

function buildResponse(
  body: unknown,
  init: { status?: number; contentType?: string } = {},
): Response {
  const status = init.status ?? 200
  const contentType = init.contentType ?? 'application/json'
  const text = body === undefined ? '' : JSON.stringify(body)
  return new Response(text, {
    status,
    headers: { 'Content-Type': contentType },
  })
}

describe('apiFetch', () => {
  it('injects Authorization Bearer token and X-Correlation-Id headers', async () => {
    fetchMock.mockResolvedValueOnce(buildResponse({ ok: true }))

    await apiFetch<{ ok: boolean }>('/v1/ping')

    expect(fetchMock).toHaveBeenCalledTimes(1)
    const call = fetchMock.mock.calls[0]
    if (!call) throw new Error('expected fetch to have been called')
    const [url, init] = call as [string, RequestInit]
    expect(url).toContain('/v1/ping')

    const headers = init.headers as Headers
    expect(headers.get('Authorization')).toBe('Bearer test-token-abc')
    expect(headers.get('X-Correlation-Id')).toBeTruthy()
    expect(headers.get('Content-Type')).toBe('application/json')
  })

  it('triggers onUnauthorized callback on 401 responses', async () => {
    fetchMock.mockResolvedValueOnce(
      buildResponse(
        { type: 'about:blank', title: 'Unauthorized', status: 401 },
        { status: 401, contentType: 'application/problem+json' },
      ),
    )

    await expect(apiFetch('/v1/protected')).rejects.toBeInstanceOf(ApiError)

    expect(onUnauthorized).toHaveBeenCalledTimes(1)
  })

  it('parses Problem Details (RFC 7807) into ApiError', async () => {
    const problem = {
      type: 'https://example.com/probs/out-of-stock',
      title: 'Out of stock',
      status: 422,
      detail: 'O item esta indisponivel',
      instance: '/v1/orders/42',
      traceId: 'abc-123',
    }

    fetchMock.mockResolvedValueOnce(
      buildResponse(problem, { status: 422, contentType: 'application/problem+json' }),
    )

    let caught: unknown
    try {
      await apiFetch('/v1/orders')
    } catch (err) {
      caught = err
    }

    expect(caught).toBeInstanceOf(ApiError)
    const apiErr = caught as ApiError
    expect(apiErr.status).toBe(422)
    expect(apiErr.problem.title).toBe('Out of stock')
    expect(apiErr.problem.detail).toBe('O item esta indisponivel')
    expect(apiErr.problem.type).toBe('https://example.com/probs/out-of-stock')
    expect(apiErr.problem.traceId).toBe('abc-123')
    // toUserMessage usa detail como mensagem
    expect(apiErr.message).toBe('O item esta indisponivel')
  })

  it('generates a fresh correlation id per request', async () => {
    // Cada chamada precisa de uma Response nova — body so pode ser lido uma vez.
    fetchMock.mockImplementation(async () => buildResponse({ ok: true }))

    await apiFetch('/v1/ping')
    await apiFetch('/v1/ping')

    expect(fetchMock).toHaveBeenCalledTimes(2)
    const call1 = fetchMock.mock.calls[0]
    const call2 = fetchMock.mock.calls[1]
    if (!call1 || !call2) throw new Error('expected fetch to have been called twice')
    const headers1 = (call1[1] as RequestInit).headers as Headers
    const headers2 = (call2[1] as RequestInit).headers as Headers

    const cid1 = headers1.get('X-Correlation-Id')
    const cid2 = headers2.get('X-Correlation-Id')

    expect(cid1).toBeTruthy()
    expect(cid2).toBeTruthy()
    expect(cid1).not.toBe(cid2)
  })

  it('returns parsed JSON body on success', async () => {
    fetchMock.mockResolvedValueOnce(buildResponse({ value: 42 }))

    const result = await apiFetch<{ value: number }>('/v1/answer')

    expect(result).toEqual({ value: 42 })
  })

  it('returns undefined on 204 No Content', async () => {
    // 204 nao admite body no construtor de Response em jsdom — precisa ser null.
    fetchMock.mockResolvedValueOnce(
      new Response(null, { status: 204 }),
    )

    const result = await apiFetch<undefined>('/v1/delete', { method: 'DELETE' })

    expect(result).toBeUndefined()
  })

  it('does not call onUnauthorized for non-401 errors', async () => {
    fetchMock.mockResolvedValueOnce(
      buildResponse(
        { title: 'Not Found', status: 404 },
        { status: 404, contentType: 'application/problem+json' },
      ),
    )

    await expect(apiFetch('/v1/missing')).rejects.toBeInstanceOf(ApiError)

    expect(onUnauthorized).not.toHaveBeenCalled()
  })
})

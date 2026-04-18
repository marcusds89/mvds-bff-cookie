import { describe, it, expect } from 'vitest'
import { isProblemDetails, toUserMessage, ApiError } from './errors'
import type { ProblemDetails } from './errors'

describe('isProblemDetails', () => {
  it('returns true for object with type', () => {
    expect(isProblemDetails({ type: 'about:blank' })).toBe(true)
  })

  it('returns true for object with title', () => {
    expect(isProblemDetails({ title: 'Not Found' })).toBe(true)
  })

  it('returns true for object with status', () => {
    expect(isProblemDetails({ status: 404 })).toBe(true)
  })

  it('returns false for null', () => {
    expect(isProblemDetails(null)).toBe(false)
  })

  it('returns false for string', () => {
    expect(isProblemDetails('error')).toBe(false)
  })

  it('returns false for empty object', () => {
    expect(isProblemDetails({})).toBe(false)
  })
})

describe('toUserMessage', () => {
  it('returns detail when present', () => {
    const p: ProblemDetails = { detail: 'Email already exists' }
    expect(toUserMessage(p)).toBe('Email already exists')
  })

  it('returns translated message for 401', () => {
    const p: ProblemDetails = { status: 401 }
    expect(toUserMessage(p)).toContain('sessao')
  })

  it('returns translated message for 500', () => {
    const p: ProblemDetails = { status: 500 }
    expect(toUserMessage(p)).toContain('servidor')
  })

  it('returns title for unknown status', () => {
    const p: ProblemDetails = { status: 418, title: 'Teapot' }
    expect(toUserMessage(p)).toBe('Teapot')
  })

  it('returns fallback for unknown status without title', () => {
    const p: ProblemDetails = { status: 418 }
    expect(toUserMessage(p)).toContain('inesperado')
  })
})

describe('ApiError', () => {
  it('extends Error', () => {
    const err = new ApiError({ status: 404, title: 'Not Found' }, 404)
    expect(err).toBeInstanceOf(Error)
    expect(err.name).toBe('ApiError')
    expect(err.status).toBe(404)
  })

  it('has problem property', () => {
    const problem: ProblemDetails = { status: 422, detail: 'Invalid' }
    const err = new ApiError(problem, 422)
    expect(err.problem).toBe(problem)
    expect(err.message).toBe('Invalid')
  })
})

import type { z } from 'zod'
import { ensureMockApiStarted } from '@/lib/mock-api-runtime'

export class ApiError extends Error {
  readonly code = 'API_ERROR' as const
  readonly status: number
  readonly fieldErrors?: Record<string, string>

  constructor(
    status: number,
    message: string,
    fieldErrors?: Record<string, string>,
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

export function isApiError(error: unknown): error is ApiError {
  if (typeof error !== 'object' || error === null) return false
  const candidate = error as { code?: unknown; status?: unknown }
  return candidate.code === 'API_ERROR' && typeof candidate.status === 'number'
}

interface RequestOptions<T> {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE'
  body?: unknown
  signal?: AbortSignal
  schema?: z.ZodType<T>
}

export async function request<T>(
  url: string,
  options: RequestOptions<T> & { schema: z.ZodType<T> },
): Promise<T>
export async function request(
  url: string,
  options?: RequestOptions<void>,
): Promise<void>
export async function request<T>(
  url: string,
  options: RequestOptions<T> = {},
): Promise<T> {
  const { method = 'GET', body, signal, schema } = options

  await ensureMockApiStarted()

  let response: Response
  try {
    response = await fetch(url, {
      method,
      signal,
      headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    throw new Error(
      'Unable to reach the server. Check your connection and try again.',
      { cause: error },
    )
  }

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`
    let fieldErrors: Record<string, string> | undefined

    try {
      const rawError: unknown = await response.json()
      if (rawError && typeof rawError === 'object') {
        const payload = rawError as Record<string, unknown>
        if (typeof payload.message === 'string' && payload.message) {
          message = payload.message
        }
        const rawFieldErrors = payload.errors
        if (
          rawFieldErrors &&
          typeof rawFieldErrors === 'object' &&
          !Array.isArray(rawFieldErrors)
        ) {
          const parsedFieldErrors: Record<string, string> = {}
          for (const [key, value] of Object.entries(rawFieldErrors)) {
            if (typeof value === 'string') {
              parsedFieldErrors[key] = value
            } else if (Array.isArray(value)) {
              const first = value[0]
              if (typeof first === 'string') parsedFieldErrors[key] = first
            }
          }
          if (Object.keys(parsedFieldErrors).length > 0) {
            fieldErrors = parsedFieldErrors
          }
        }
      }
    } catch {
      // Non-JSON error body; keep fallback status message.
    }

    throw new ApiError(response.status, message, fieldErrors)
  }

  if (response.status === 204 || !schema) {
    return undefined as T
  }

  const data: unknown = await response.json()
  return schema.parse(data)
}

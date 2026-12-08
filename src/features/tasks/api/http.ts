import { z } from 'zod'
import { ensureMockApiStarted } from '@/lib/mock-api-runtime'

export class ApiError extends Error {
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

const errorPayloadSchema = z.object({
  message: z.string().optional(),
  errors: z.record(z.string(), z.string()).optional(),
})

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
      const parsedError = errorPayloadSchema.safeParse(rawError)
      if (parsedError.success) {
        if (parsedError.data.message) {
          message = parsedError.data.message
        }
        if (parsedError.data.errors) {
          fieldErrors = parsedError.data.errors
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

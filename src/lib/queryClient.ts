import { QueryClient } from '@tanstack/react-query'
import { ApiError } from '@/features/tasks/api/http'

function shouldRetryQuery(failureCount: number, error: unknown): boolean {
  if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
    return false
  }
  return failureCount < 1
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      gcTime: 5 * 60_000,
      retry: shouldRetryQuery,
    },
    mutations: {
      networkMode: 'always',
      retry: false,
    },
  },
})

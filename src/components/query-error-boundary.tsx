import type { PropsWithChildren } from 'react'
import { ErrorBoundary } from 'react-error-boundary'
import { QueryErrorResetBoundary } from '@tanstack/react-query'
import { ApiError } from '@/features/tasks/api/http'
import { ErrorState } from './error-state'

interface QueryErrorBoundaryProps extends PropsWithChildren {
  resetKeys?: unknown[]
}

export function QueryErrorBoundary({
  children,
  resetKeys,
}: QueryErrorBoundaryProps) {
  return (
    <QueryErrorResetBoundary>
      {({ reset }) => (
        <ErrorBoundary
          onReset={reset}
          resetKeys={resetKeys}
          fallbackRender={({ error, resetErrorBoundary }) => (
            <ErrorState
              message={
                error instanceof ApiError
                  ? error.message
                  : 'Could not load this part of the dashboard.'
              }
              onRetry={resetErrorBoundary}
            />
          )}
        >
          {children}
        </ErrorBoundary>
      )}
    </QueryErrorResetBoundary>
  )
}

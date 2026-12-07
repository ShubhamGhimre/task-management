import { ErrorState } from '@/components/error-state'
import { TaskCardSkeleton } from '@/components/task-card-skeleton'
import { TaskTableSkeleton } from '@/components/task-table-skeleton'
import { Skeleton } from '@/components/ui/skeleton'

export function RoutePending() {
  return (
    <main
      aria-busy="true"
      aria-label="Loading task dashboard"
      className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-4 px-4 py-5 sm:gap-5 sm:px-6 sm:py-6"
    >
      <header className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-3 w-56 max-w-full" />
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="size-9 rounded-lg" />
          <Skeleton className="h-9 w-28 rounded-lg" />
        </div>
      </header>

      <section
        aria-label="Loading task statistics"
        className="grid grid-cols-2 gap-2 sm:grid-cols-4"
      >
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="rounded-lg border border-border bg-card px-3 py-2.5"
          >
            <Skeleton className="h-3 w-20" />
            <Skeleton className="mt-2 h-6 w-10" />
          </div>
        ))}
      </section>

      <section
        aria-label="Loading task filters"
        className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-6"
      >
        {Array.from({ length: 6 }, (_, index) => (
          <Skeleton
            key={index}
            className={`h-9 w-full ${index === 0 ? 'sm:col-span-2 lg:col-span-1' : ''}`}
          />
        ))}
      </section>

      <TaskTableSkeleton />
      <TaskCardSkeleton />
    </main>
  )
}

export function RouteError({
  error,
  reset,
}: {
  error: unknown
  reset: () => void
}) {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6">
      <ErrorState
        message={error instanceof Error ? error.message : 'The route failed to load.'}
        onRetry={reset}
      />
    </main>
  )
}

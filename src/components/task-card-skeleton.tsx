import { Skeleton } from '@/components/ui/skeleton'

const SKELETON_CARDS = 5

export function TaskCardSkeleton({ count = SKELETON_CARDS }: { count?: number }) {
  return (
    <div
      aria-busy="true"
      aria-label="Loading tasks"
      className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card md:hidden"
    >
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="px-3.5 py-3">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1 space-y-1.5">
              <Skeleton className="h-3 w-14" />
              <Skeleton className="h-4 w-4/5" />
              <Skeleton className="h-3 w-3/5" />
            </div>
            <Skeleton className="size-7 shrink-0 rounded-md" />
          </div>
          <div className="mt-2.5 flex items-center gap-2">
            <Skeleton className="h-5 w-20 rounded-md" />
            <Skeleton className="h-5 w-14 rounded" />
            <Skeleton className="h-3.5 w-20" />
            <Skeleton className="ml-auto size-5 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  )
}

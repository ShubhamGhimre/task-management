import { Skeleton } from '@/components/ui/skeleton'
import { cn } from 'cn'

const SKELETON_CARDS = 6

export function TaskCardSkeleton({
  count = SKELETON_CARDS,
  gridMode = false,
}: {
  count?: number
  gridMode?: boolean
}) {
  return (
    <div
      aria-busy="true"
      aria-label="Loading tasks"
      className={cn(
        'grid grid-cols-1 gap-3',
        gridMode ? 'md:grid-cols-2 lg:grid-cols-3' : 'md:hidden',
      )}
    >
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          className="flex flex-col justify-between gap-3 rounded-lg border border-border bg-card p-3.5"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1 space-y-1.5">
              <Skeleton className="h-4 w-4/5" />
              <Skeleton className="h-3 w-3/5" />
            </div>
            <Skeleton className="size-7 shrink-0 rounded-md" />
          </div>
          <div className="flex items-center gap-2 border-t border-border/60 pt-2.5">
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

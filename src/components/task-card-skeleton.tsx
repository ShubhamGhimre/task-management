import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

const SKELETON_CARDS = 5

export function TaskCardSkeleton({ count = SKELETON_CARDS }: { count?: number }) {
  return (
    <div
      aria-busy="true"
      aria-label="Loading tasks"
      className="space-y-3 md:hidden"
    >
      {Array.from({ length: count }, (_, index) => (
        <Card key={index} size="sm" className="gap-3">
          <CardHeader className="gap-2">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-4 w-4/5" />
                <Skeleton className="h-3 w-3/5" />
              </div>
              <Skeleton className="size-7 shrink-0 rounded-md" />
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-2">
              <Skeleton className="h-5 w-20 rounded-full" />
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
            <div className="flex items-center justify-between border-t border-border pt-2.5">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-3.5 w-24" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

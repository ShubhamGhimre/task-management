import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

const SKELETON_ROWS = 5

export function TaskTableSkeleton({ count = SKELETON_ROWS }: { count?: number }) {
  return (
    <div
      aria-busy="true"
      aria-label="Loading tasks"
      className="hidden overflow-hidden rounded-lg border border-border bg-card md:block"
    >
      <Table className="w-full table-fixed">
        <TableHeader>
          <TableRow className="h-9 bg-muted/40 hover:bg-muted/40">
            <TableHead className="w-24 pl-3.5 text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
              ID
            </TableHead>
            <TableHead className="w-auto text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
              Task
            </TableHead>
            <TableHead className="w-32 text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
              Status
            </TableHead>
            <TableHead className="w-24 text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
              Priority
            </TableHead>
            <TableHead className="w-32 text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
              Due Date
            </TableHead>
            <TableHead className="w-40 text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
              Assignee
            </TableHead>
            <TableHead className="w-11 pr-3 text-right">
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="divide-y divide-border">
          {Array.from({ length: count }, (_, index) => (
            <TableRow key={index}>
              <TableCell className="py-2.5 pr-2 pl-3.5">
                <Skeleton className="h-3.5 w-14" />
              </TableCell>
              <TableCell className="py-2.5 pr-3">
                <div className="space-y-1.5">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </TableCell>
              <TableCell className="px-2 py-2.5">
                <Skeleton className="h-5 w-20 rounded-md" />
              </TableCell>
              <TableCell className="px-2 py-2.5">
                <Skeleton className="h-5 w-14 rounded" />
              </TableCell>
              <TableCell className="px-2 py-2.5">
                <Skeleton className="h-3.5 w-20" />
              </TableCell>
              <TableCell className="px-2 py-2.5">
                <div className="flex items-center gap-2">
                  <Skeleton className="size-5 shrink-0 rounded-full" />
                  <Skeleton className="h-3.5 w-24" />
                </div>
              </TableCell>
              <TableCell className="py-2.5 pr-3 pl-1 text-right">
                <Skeleton className="ml-auto size-7 rounded-md" />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

import { cn } from 'cn'
import type { TaskStatus } from '../types'

const STATUS_CONFIG: Record<
  TaskStatus,
  { label: string; dotClass: string; textClass: string }
> = {
  todo: {
    label: 'To Do',
    dotClass: 'bg-muted-foreground/70',
    textClass: 'text-foreground',
  },
  in_progress: {
    label: 'In Progress',
    dotClass: 'bg-primary',
    textClass: 'text-foreground',
  },
  done: {
    label: 'Done',
    dotClass: 'bg-secondary',
    textClass: 'text-muted-foreground',
  },
}

interface StatusBadgeProps {
  status: TaskStatus
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status]

  return (
    <span
      className={cn(
        'inline-flex w-fit items-center gap-1.5 rounded-md border border-border/60 bg-muted/40 px-2 py-0.5 text-xs font-medium whitespace-nowrap',
        config.textClass,
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn('size-1.5 shrink-0 rounded-full', config.dotClass)}
      />
      <span>{config.label}</span>
    </span>
  )
}

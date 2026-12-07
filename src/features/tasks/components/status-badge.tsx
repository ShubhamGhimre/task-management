import { Badge } from '@/components/ui/badge'
import { cn } from 'cn'
import type { TaskStatus } from '../types'

const STATUS_CONFIG: Record<
  TaskStatus,
  { label: string; className: string }
> = {
  todo: {
    label: 'To Do',
    className: 'border-border bg-muted text-muted-foreground',
  },
  in_progress: {
    label: 'In Progress',
    className: 'border-primary/25 bg-primary/10 text-primary',
  },
  done: {
    label: 'Done',
    className: 'border-secondary/25 bg-secondary/10 text-secondary',
  },
}

interface StatusBadgeProps {
  status: TaskStatus
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status]

  return (
    <Badge
      variant="outline"
      className={cn('font-medium', config.className, className)}
    >
      {config.label}
    </Badge>
  )
}

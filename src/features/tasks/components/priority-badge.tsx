import { Badge } from '@/components/ui/badge'
import { cn } from 'cn'
import type { TaskPriority } from '../types'

const PRIORITY_CONFIG: Record<
  TaskPriority,
  { label: string; className: string }
> = {
  low: {
    label: 'Low',
    className: 'border-border bg-muted text-muted-foreground',
  },
  medium: {
    label: 'Medium',
    className: 'border-primary/25 bg-primary/10 text-primary',
  },
  high: {
    label: 'High',
    className: 'border-destructive/25 bg-destructive/10 text-destructive',
  },
}

interface PriorityBadgeProps {
  priority: TaskPriority
  className?: string
}

export function PriorityBadge({ priority, className }: PriorityBadgeProps) {
  const config = PRIORITY_CONFIG[priority]

  return (
    <Badge
      variant="outline"
      className={cn('font-medium', config.className, className)}
    >
      {config.label}
    </Badge>
  )
}

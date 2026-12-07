import { ArrowDown, ArrowUp, Minus } from 'lucide-react'
import { cn } from 'cn'
import type { TaskPriority } from '../types'

const PRIORITY_CONFIG: Record<
  TaskPriority,
  { label: string; className: string; icon: typeof Minus }
> = {
  low: {
    label: 'Low',
    className: 'bg-muted text-muted-foreground',
    icon: ArrowDown,
  },
  medium: {
    label: 'Med',
    className: 'bg-primary/10 text-primary',
    icon: Minus,
  },
  high: {
    label: 'High',
    className: 'bg-destructive/10 text-destructive',
    icon: ArrowUp,
  },
}

interface PriorityBadgeProps {
  priority: TaskPriority
  className?: string
}

export function PriorityBadge({ priority, className }: PriorityBadgeProps) {
  const config = PRIORITY_CONFIG[priority]
  const Icon = config.icon

  return (
    <span
      className={cn(
        'inline-flex w-fit items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium tracking-wider uppercase whitespace-nowrap',
        config.className,
        className,
      )}
    >
      <Icon aria-hidden="true" className="size-3 shrink-0" />
      <span>{config.label}</span>
    </span>
  )
}

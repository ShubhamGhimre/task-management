import { ArrowDown, ArrowUp, Minus } from 'lucide-react'
import { cn } from 'cn'
import type { TaskPriority } from '../types'

const PRIORITY_CONFIG: Record<
  TaskPriority,
  { label: string; className: string; icon: typeof Minus }
> = {
  low: {
    label: 'Low',
    className:
      'border-emerald-500/25 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300',
    icon: ArrowDown,
  },
  medium: {
    label: 'Medium',
    className:
      'border-amber-500/25 bg-amber-500/10 text-amber-800 dark:text-amber-300',
    icon: Minus,
  },
  high: {
    label: 'High',
    className:
      'border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-300',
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
        'inline-flex w-fit items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] leading-4 font-semibold whitespace-nowrap',
        config.className,
        className,
      )}
    >
      <Icon aria-hidden="true" className="size-3 shrink-0" />
      <span>{config.label}</span>
    </span>
  )
}

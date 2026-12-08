import { ArrowDown, ArrowUp, ChevronDown, Minus } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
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

const PRIORITY_ORDER: TaskPriority[] = ['low', 'medium', 'high']

interface PriorityBadgeProps {
  priority: TaskPriority
  className?: string
  taskTitle?: string
  onPriorityChange?: (priority: TaskPriority) => void
}

export function PriorityBadge({
  priority,
  className,
  taskTitle,
  onPriorityChange,
}: PriorityBadgeProps) {
  const config = PRIORITY_CONFIG[priority]
  const Icon = config.icon
  const badgeClassName = cn(
    'inline-flex w-fit items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] leading-4 font-semibold whitespace-nowrap',
    config.className,
    className,
  )

  if (!onPriorityChange) {
    return (
      <span className={badgeClassName}>
        <Icon aria-hidden="true" className="size-3 shrink-0" />
        <span>{config.label}</span>
      </span>
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <button
            type="button"
            aria-label={
              taskTitle
                ? `Change priority for ${taskTitle}, current priority ${config.label}`
                : `Change priority, current priority ${config.label}`
            }
            className={cn(
              badgeClassName,
              'cursor-pointer transition-colors hover:brightness-95 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none dark:hover:brightness-110',
            )}
          />
        }
      >
        <Icon aria-hidden="true" className="size-3 shrink-0" />
        <span>{config.label}</span>
        <ChevronDown aria-hidden="true" className="size-3 opacity-70" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-32">
        <DropdownMenuRadioGroup
          value={priority}
          onValueChange={(nextValue) => {
            if (nextValue && nextValue !== priority) {
              onPriorityChange(nextValue as TaskPriority)
            }
          }}
        >
          {PRIORITY_ORDER.map((option) => {
            const optionConfig = PRIORITY_CONFIG[option]
            const OptionIcon = optionConfig.icon
            return (
              <DropdownMenuRadioItem key={option} value={option}>
                <OptionIcon aria-hidden="true" className="size-3 shrink-0" />
                <span>{optionConfig.label}</span>
              </DropdownMenuRadioItem>
            )
          })}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

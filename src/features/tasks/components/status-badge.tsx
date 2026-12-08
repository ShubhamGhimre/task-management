import { memo } from 'react'
import { ChevronDown } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from 'cn'
import type { TaskStatus } from '../types'

const STATUS_CONFIG: Record<
  TaskStatus,
  { label: string; dotClass: string; badgeClass: string }
> = {
  todo: {
    label: 'To Do',
    dotClass: 'bg-slate-500',
    badgeClass:
      'border-slate-500/25 bg-slate-500/10 text-slate-700 dark:text-slate-300',
  },
  in_progress: {
    label: 'In Progress',
    dotClass: 'bg-sky-500',
    badgeClass:
      'border-sky-500/25 bg-sky-500/10 text-sky-700 dark:text-sky-300',
  },
  done: {
    label: 'Done',
    dotClass: 'bg-green-500',
    badgeClass:
      'border-green-500/25 bg-green-500/10 text-green-800 dark:text-green-300',
  },
}

const STATUS_ORDER: TaskStatus[] = ['todo', 'in_progress', 'done']

interface StatusBadgeProps {
  status: TaskStatus
  className?: string
  onStatusChange?: (status: TaskStatus) => void
  taskTitle?: string
}

export const StatusBadge = memo(function StatusBadge({
  status,
  className,
  onStatusChange,
  taskTitle,
}: StatusBadgeProps) {
  const config = STATUS_CONFIG[status]

  if (!onStatusChange) {
    return (
      <span
        className={cn(
          'inline-flex w-fit items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] leading-4 font-semibold whitespace-nowrap',
          config.badgeClass,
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

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <button
            type="button"
            aria-label={
              taskTitle
                ? `Change status for ${taskTitle}, current status ${config.label}`
                : `Change status, current status ${config.label}`
            }
            className={cn(
              'inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] leading-4 font-semibold whitespace-nowrap transition-colors hover:brightness-95 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none dark:hover:brightness-110',
              config.badgeClass,
              className,
            )}
          />
        }
      >
        <span
          aria-hidden="true"
          className={cn('size-1.5 shrink-0 rounded-full', config.dotClass)}
        />
        <span>{config.label}</span>
        <ChevronDown
          aria-hidden="true"
          className="size-3 opacity-70"
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-36">
        <DropdownMenuRadioGroup
          value={status}
          onValueChange={(nextValue) => {
            if (nextValue && nextValue !== status) {
              onStatusChange(nextValue as TaskStatus)
            }
          }}
        >
          {STATUS_ORDER.map((option) => {
            const optionConfig = STATUS_CONFIG[option]
            return (
              <DropdownMenuRadioItem key={option} value={option}>
                <span
                  aria-hidden="true"
                  className={cn(
                    'size-1.5 shrink-0 rounded-full',
                    optionConfig.dotClass,
                  )}
                />
                <span>{optionConfig.label}</span>
              </DropdownMenuRadioItem>
            )
          })}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
})

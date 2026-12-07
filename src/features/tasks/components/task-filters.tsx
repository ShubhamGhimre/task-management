import { LayoutGrid, LayoutList, RotateCcw, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from 'cn'
import type { TaskPriority, TaskStatus } from '../types'

export type TaskSortOption =
  | 'dueDate_asc'
  | 'dueDate_desc'
  | 'createdAt_desc'
  | 'createdAt_asc'

export type TaskViewMode = 'table' | 'grid'

const STATUS_ITEMS: Record<TaskStatus | 'all', string> = {
  all: 'All statuses',
  todo: 'To Do',
  in_progress: 'In Progress',
  done: 'Done',
}

const PRIORITY_ITEMS: Record<TaskPriority | 'all', string> = {
  all: 'All priorities',
  low: 'Low',
  medium: 'Medium',
  high: 'High',
}

const SORT_ITEMS: Record<TaskSortOption, string> = {
  dueDate_asc: 'Due date (soonest)',
  dueDate_desc: 'Due date (latest)',
  createdAt_desc: 'Created (newest)',
  createdAt_asc: 'Created (oldest)',
}

interface TaskFiltersProps {
  search?: string
  onSearchChange?: (value: string) => void
  status?: TaskStatus | 'all'
  onStatusChange?: (value: TaskStatus | 'all') => void
  priority?: TaskPriority | 'all'
  onPriorityChange?: (value: TaskPriority | 'all') => void
  sort?: TaskSortOption
  onSortChange?: (value: TaskSortOption) => void
  onClearFilters?: () => void
  viewMode?: TaskViewMode
  onViewModeChange?: (mode: TaskViewMode) => void
}

export function TaskFilters({
  search = '',
  onSearchChange,
  status = 'all',
  onStatusChange,
  priority = 'all',
  onPriorityChange,
  sort = 'dueDate_asc',
  onSortChange,
  onClearFilters,
  viewMode = 'table',
  onViewModeChange,
}: TaskFiltersProps) {
  return (
    <section
      aria-label="Task filters"
      className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between"
    >
      <div className="relative w-full min-w-0 lg:max-w-xs">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          type="search"
          aria-label="Filter tasks"
          value={onSearchChange ? search : undefined}
          defaultValue={onSearchChange ? undefined : search}
          onChange={(event) => onSearchChange?.(event.target.value)}
          placeholder="Filter tasks..."
          className="h-9 bg-card pr-8 pl-8 text-sm"
        />
        <kbd
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-2 hidden -translate-y-1/2 rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] leading-none text-muted-foreground sm:inline-block"
        >
          /
        </kbd>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 md:flex md:flex-wrap md:items-center">
        <Select
          value={status}
          items={STATUS_ITEMS}
          onValueChange={(value) => {
            if (value) onStatusChange?.(value as TaskStatus | 'all')
          }}
        >
          <SelectTrigger
            aria-label="Filter by status"
            className="h-9 w-full bg-card data-[size=default]:h-9 md:w-34"
          >
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(STATUS_ITEMS).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={priority}
          items={PRIORITY_ITEMS}
          onValueChange={(value) => {
            if (value) onPriorityChange?.(value as TaskPriority | 'all')
          }}
        >
          <SelectTrigger
            aria-label="Filter by priority"
            className="h-9 w-full bg-card data-[size=default]:h-9 md:w-34"
          >
            <SelectValue placeholder="All priorities" />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(PRIORITY_ITEMS).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={sort}
          items={SORT_ITEMS}
          onValueChange={(value) => {
            if (value) onSortChange?.(value as TaskSortOption)
          }}
        >
          <SelectTrigger
            aria-label="Sort tasks"
            className="h-9 w-full bg-card data-[size=default]:h-9 md:w-44"
          >
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(SORT_ITEMS).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button
          type="button"
          variant="ghost"
          onClick={onClearFilters}
          className="h-9 w-full px-2.5 text-muted-foreground hover:text-foreground md:w-auto"
        >
          <RotateCcw className="size-3.5" />
          Reset
        </Button>

        <div
          role="group"
          aria-label="Task layout view"
          className="hidden h-9 items-center rounded-lg border border-border bg-card p-0.5 md:inline-flex"
        >
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Table view"
            aria-pressed={viewMode === 'table'}
            onClick={() => onViewModeChange?.('table')}
            className={cn(
              'h-7 w-7 rounded-md',
              viewMode === 'table'
                ? 'bg-muted text-foreground'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <LayoutList className="size-3.5" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Grid view"
            aria-pressed={viewMode === 'grid'}
            onClick={() => onViewModeChange?.('grid')}
            className={cn(
              'h-7 w-7 rounded-md',
              viewMode === 'grid'
                ? 'bg-muted text-foreground'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <LayoutGrid className="size-3.5" />
          </Button>
        </div>
      </div>
    </section>
  )
}

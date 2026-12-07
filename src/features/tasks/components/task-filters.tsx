import { Search, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { TaskPriority, TaskStatus } from '../types'

export type TaskSortOption =
  | 'dueDate_asc'
  | 'dueDate_desc'
  | 'createdAt_desc'
  | 'createdAt_asc'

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
  dueDate_asc: 'Due date (asc)',
  dueDate_desc: 'Due date (desc)',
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
}: TaskFiltersProps) {
  return (
    <section
      aria-label="Task filters"
      className="flex flex-col gap-3 rounded-xl border border-border bg-card p-3 sm:p-4 lg:flex-row lg:items-center"
    >
      <div className="relative flex-1 min-w-0">
        <label htmlFor="task-search" className="sr-only">
          Search tasks
        </label>
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          id="task-search"
          type="search"
          value={search}
          onChange={(event) => onSearchChange?.(event.target.value)}
          placeholder="Search tasks by title or assignee..."
          className="pl-8"
        />
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:flex lg:items-center">
        <Select
          value={status}
          items={STATUS_ITEMS}
          onValueChange={(value) => {
            if (value) onStatusChange?.(value as TaskStatus | 'all')
          }}
        >
          <SelectTrigger aria-label="Filter by status" className="w-full lg:w-36">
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
            className="w-full lg:w-36"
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
          <SelectTrigger aria-label="Sort tasks" className="w-full lg:w-44">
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
      </div>

      <Button
        type="button"
        variant="outline"
        size="default"
        onClick={onClearFilters}
        className="w-full lg:w-auto"
      >
        <X className="size-4" />
        Clear filters
      </Button>
    </section>
  )
}

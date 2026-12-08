import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { m, useReducedMotion } from 'framer-motion'
import {
  Columns3,
  LayoutGrid,
  LayoutList,
  RotateCcw,
  Search,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { FilterSelect } from '@/components/filter-select'
import { cn } from 'cn'
import { useDebounce } from '../hooks/use-debounce'
import type { TaskPriority, TaskStatus } from '../types'

export type TaskSortOption =
  | 'createdAt_desc'
  | 'createdAt_asc'
  | 'dueDate_asc'
  | 'dueDate_desc'

export type TaskViewMode = 'table' | 'grid' | 'kanban'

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
  createdAt_desc: 'Created (newest)',
  createdAt_asc: 'Created (oldest)',
  dueDate_asc: 'Due date (soonest)',
  dueDate_desc: 'Due date (latest)',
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
  hasActiveFilters?: boolean
}

// Memoized so local search input state and dialog state changes do not cross-rerender filters or rows.
export const TaskFilters = memo(function TaskFilters({
  search = '',
  onSearchChange,
  status = 'all',
  onStatusChange,
  priority = 'all',
  onPriorityChange,
  sort = 'createdAt_desc',
  onSortChange,
  onClearFilters,
  viewMode = 'table',
  onViewModeChange,
  hasActiveFilters = false,
}: TaskFiltersProps) {
  const prefersReducedMotion = useReducedMotion()
  const [localSearch, setLocalSearch] = useState(search)
  const [syncedSearch, setSyncedSearch] = useState(search)
  const latestSearch = useRef(search)
  const debouncedSearch = useDebounce(localSearch, 300)

  if (search !== syncedSearch) {
    setSyncedSearch(search)
    setLocalSearch(search)
  }

  useLayoutEffect(() => {
    latestSearch.current = search
  }, [search])

  useEffect(() => {
    if (debouncedSearch !== latestSearch.current) {
      onSearchChange?.(debouncedSearch)
    }
  }, [debouncedSearch, onSearchChange])

  return (
    <m.section
      aria-label="Task filters"
      initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: prefersReducedMotion ? 0 : 0.3,
        delay: prefersReducedMotion ? 0 : 0.16,
        ease: [0.16, 1, 0.3, 1],
      }}
      className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between"
    >
      <div className="group relative w-full min-w-0 lg:max-w-64 lg:flex-1">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground transition-colors duration-200 group-focus-within:text-foreground"
        />
        <Input
          type="search"
          aria-label="Filter tasks"
          value={localSearch}
          onChange={(event) => setLocalSearch(event.target.value)}
          placeholder="Filter tasks..."
          className="h-9 bg-card pr-8 pl-8 text-sm"
        />
       
      </div>

      <div className="grid min-w-0 shrink-0 grid-cols-1 gap-2 sm:grid-cols-2 md:flex md:flex-wrap md:items-center lg:flex-nowrap">
        <FilterSelect
          value={status}
          onValueChange={(value) => onStatusChange?.(value as TaskStatus | 'all')}
          options={Object.entries(STATUS_ITEMS).map(([value, label]) => ({ value, label }))}
          placeholder="All statuses"
          aria-label="Filter by status"
          groupLabel="Status"
        />

        <FilterSelect
          value={priority}
          onValueChange={(value) => onPriorityChange?.(value as TaskPriority | 'all')}
          options={Object.entries(PRIORITY_ITEMS).map(([value, label]) => ({ value, label }))}
          placeholder="All priorities"
          aria-label="Filter by priority"
          groupLabel="Priority"
        />

        <FilterSelect
          value={sort}
          onValueChange={(value) => onSortChange?.(value as TaskSortOption)}
          options={Object.entries(SORT_ITEMS).map(([value, label]) => ({ value, label }))}
          placeholder="Sort by"
          aria-label="Sort tasks"
          groupLabel="Sort by"
        />

        <Button
          type="button"
          variant="ghost"
          onClick={() => {
            setLocalSearch('')
            onClearFilters?.()
          }}
          disabled={!hasActiveFilters}
          className="h-9 w-full shrink-0 px-2.5 text-muted-foreground hover:text-foreground md:w-auto"
        >
          <RotateCcw className="size-3.5 transition-transform duration-200 group-hover/button:-rotate-45 motion-reduce:transform-none" />
          Reset
        </Button>

        <div
          role="group"
          aria-label="Task layout view"
          className="hidden h-9 w-fit shrink-0 items-center rounded-lg border border-border bg-card p-0.5 md:inline-flex"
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
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Kanban view"
            aria-pressed={viewMode === 'kanban'}
            onClick={() => onViewModeChange?.('kanban')}
            className={cn(
              'hidden h-7 w-7 rounded-md md:inline-flex',
              viewMode === 'kanban'
                ? 'bg-muted text-foreground'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <Columns3 className="size-3.5" />
          </Button>
        </div>
      </div>
    </m.section>
  )
})

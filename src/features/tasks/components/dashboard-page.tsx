import { lazy, memo, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { useIsFetching, useQueryClient } from '@tanstack/react-query'
import { LoaderCircle, Plus, RefreshCw } from 'lucide-react'
import { EmptyState } from '@/components/empty-state'
import { ErrorState } from '@/components/error-state'
import { ModeToggle } from '@/components/mode-toggle'
import { QueryErrorBoundary } from '@/components/query-error-boundary'
import { Spinner } from '@/components/spinner'
import { TaskCardSkeleton } from '@/components/task-card-skeleton'
import { TaskTableSkeleton } from '@/components/task-table-skeleton'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from '@/components/ui/dialog'
import { useThrottledCallback } from '@/hooks/use-throttled-callback'
import { cn } from 'cn'
import { useTaskDialogs } from '../hooks/use-task-dialogs'
import { useTaskFilters } from '../hooks/use-task-filters'
import { useUpdateTask } from '../hooks/use-task-mutations'
import { useTaskStats, useTasks } from '../hooks/use-tasks'
import { useUsers } from '../hooks/use-users'
import { queryKeys } from '../api/queryKeys'
import type { TaskFilters, TaskStatus, TaskWithAssignee } from '../types'
import { DeleteConfirmDialog } from './delete-confirm-dialog'
import { TaskCard } from './task-card'
import { TaskDetailDialog } from './task-detail-dialog'
import {
  TaskFilters as TaskFilterControls,
  type TaskSortOption,
  type TaskViewMode,
} from './task-filters'
import { TaskPagination } from './task-pagination'
import { TaskTable } from './task-table'
import {
  loadTaskFormDialog,
  preloadTaskFormDialog,
} from './task-form-dialog-loader'

const LazyTaskFormDialog = lazy(() =>
  loadTaskFormDialog().then((module) => ({
    default: module.TaskFormDialog,
  })),
)

const SORT_FILTERS: Record<
  TaskSortOption,
  Pick<TaskFilters, 'sortBy' | 'order'>
> = {
  dueDate_asc: { sortBy: 'dueDate', order: 'asc' },
  dueDate_desc: { sortBy: 'dueDate', order: 'desc' },
  createdAt_desc: { sortBy: 'createdAt', order: 'desc' },
  createdAt_asc: { sortBy: 'createdAt', order: 'asc' },
}

function TaskLoadingView({ viewMode }: { viewMode: TaskViewMode }) {
  return (
    <>
      {viewMode === 'table' && <TaskTableSkeleton />}
      <TaskCardSkeleton gridMode={viewMode === 'grid'} />
    </>
  )
}

function TaskCountBadge() {
  const statsQuery = useTaskStats()

  return (
    <span className="inline-flex items-center rounded-md border border-border bg-muted/50 px-1.5 py-0.5 font-mono text-[11px] font-medium tabular-nums text-muted-foreground">
      {statsQuery.isPending ? '—' : (statsQuery.data?.total ?? 0)} tasks
    </span>
  )
}

// Isolated from DashboardPage so throttled scroll updates only re-render the sticky header.
const DashboardHeader = memo(function DashboardHeader({
  onOpenCreate,
  onPreloadForm,
}: {
  onOpenCreate: () => void
  onPreloadForm: () => void
}) {
  const [isScrolled, setIsScrolled] = useState(false)
  const queryClient = useQueryClient()
  const listsFetching = useIsFetching({ queryKey: queryKeys.tasks.lists() })
  const statsFetching = useIsFetching({ queryKey: queryKeys.tasks.stats() })
  const isFetching = listsFetching > 0 || statsFetching > 0

  const handleThrottledRefresh = useThrottledCallback(() => {
    void queryClient.refetchQueries({
      queryKey: queryKeys.tasks.lists(),
      type: 'active',
    })
    void queryClient.refetchQueries({
      queryKey: queryKeys.tasks.stats(),
      type: 'active',
    })
  }, 2000)

  // Throttle updates the sticky header shadow at ~100ms intervals during scroll, whereas debounce would lag until scrolling stops.
  const handleScroll = useThrottledCallback(
    () => {
      const nextScrolled = window.scrollY > 4
      setIsScrolled((prev) => (prev === nextScrolled ? prev : nextScrolled))
    },
    100,
    { trailing: true },
  )

  useEffect(() => {
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [handleScroll])

  return (
    <header
      className={cn(
        'sticky top-0 z-20 -mx-4 flex min-w-0 flex-col gap-3 border-b bg-background/95 px-4 pt-4 pb-3 backdrop-blur-xs transition-[border-color,box-shadow] duration-150 sm:-mx-6 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:pt-5 sm:pb-4',
        isScrolled
          ? 'border-border shadow-sm'
          : 'border-border/80 shadow-none',
      )}
    >
      <div className="min-w-0 space-y-0.5">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-lg font-semibold tracking-tight text-foreground sm:text-xl">
            Task Dashboard
          </h1>
          <TaskCountBadge />
        </div>
        <p className="text-xs text-muted-foreground">
          Active sprint queue and backlog triage
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <ModeToggle />
        <Button
          type="button"
          variant="outline"
          onClick={handleThrottledRefresh}
          disabled={isFetching}
          aria-label="Refresh tasks"
          className="flex-1 sm:flex-initial"
        >
          <RefreshCw
            className={cn(
              'size-3.5',
              isFetching && 'animate-spin motion-reduce:animate-none',
            )}
          />
          <span>Refresh</span>
        </Button>
        <Button
          type="button"
          onClick={onOpenCreate}
          onMouseEnter={onPreloadForm}
          onFocus={onPreloadForm}
          onPointerDown={onPreloadForm}
          className="flex-1 sm:flex-initial"
        >
          <Plus className="size-4" />
          New Task
        </Button>
      </div>
    </header>
  )
})

const TaskStatsSection = memo(function TaskStatsSection() {
  const statsQuery = useTaskStats()

  return (
    <section
      aria-label="Task statistics"
      className="grid min-w-0 grid-cols-2 gap-2 sm:grid-cols-4"
    >
      {[
        { label: 'Total tasks', value: statsQuery.data?.total },
        { label: 'In progress', value: statsQuery.data?.inProgress },
        { label: 'Overdue', value: statsQuery.data?.overdue },
        { label: 'Completed', value: statsQuery.data?.done },
      ].map((stat) => (
        <div
          key={stat.label}
          className="min-w-0 rounded-lg border border-border bg-card px-3 py-2.5"
        >
          <p className="truncate text-xs text-muted-foreground">{stat.label}</p>
          {statsQuery.isPending ? (
            <div
              aria-label={`Loading ${stat.label.toLowerCase()}`}
              className="mt-1 h-6 w-10 animate-pulse rounded bg-muted motion-reduce:animate-none"
            />
          ) : (
            <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-foreground">
              {stat.value ?? '—'}
            </p>
          )}
        </div>
      ))}
    </section>
  )
})

interface TaskResultsProps {
  filters: TaskFilters
  simulateError: boolean
  viewMode: TaskViewMode
  hasActiveFilters: boolean
  onClearFilters: () => void
  onCreateTask: () => void
  onPageChange: (page: number) => void
  onPageSizeChange: (pageSize: TaskFilters['pageSize']) => void
  onViewTask: (task: TaskWithAssignee) => void
  onEditTask: (task: TaskWithAssignee) => void
  onDeleteTask: (task: TaskWithAssignee) => void
}

// Memoized with stable dialog/filter callbacks so opening dialogs does not re-render TaskResults or TaskTable.
const TaskResults = memo(function TaskResults({
  filters,
  simulateError,
  viewMode,
  hasActiveFilters,
  onClearFilters,
  onCreateTask,
  onPageChange,
  onPageSizeChange,
  onViewTask,
  onEditTask,
  onDeleteTask,
}: TaskResultsProps) {
  // Keep the prior page visible while filtered queries load instead of suspending the list.
  const query = useTasks({ ...filters, simulateError })
  const usersQuery = useUsers()
  const { mutate: updateTask } = useUpdateTask()

  const handleQuickStatusChange = useCallback(
    (task: TaskWithAssignee, status: TaskStatus) => {
      updateTask({
        id: task.id,
        values: {
          title: task.title,
          description: task.description,
          status,
          priority: task.priority,
          dueDate: task.dueDate,
          assignedUserId: task.assignedUserId,
        },
      })
    },
    [updateTask],
  )

  const userNames = useMemo(
    () => new Map((usersQuery.data ?? []).map((user) => [user.id, user.name])),
    [usersQuery.data],
  )
  const tasks = useMemo<TaskWithAssignee[]>(
    () =>
      (query.data?.data ?? []).map((task) => ({
        ...task,
        assignedUserName: userNames.get(task.assignedUserId) ?? 'Unknown user',
      })),
    [query.data?.data, userNames],
  )

  const listKey = `${filters.page}|${filters.pageSize}|${filters.status}|${filters.priority}|${filters.sortBy}|${filters.order}|${filters.search}`

  useEffect(() => {
    if (
      query.data &&
      query.data.totalPages > 0 &&
      filters.page > query.data.totalPages
    ) {
      onPageChange(query.data.totalPages)
    }
  }, [filters.page, onPageChange, query.data])

  if (query.isError) {
    return (
      <ErrorState
        message={
          query.error instanceof Error
            ? query.error.message
            : 'Could not retrieve the task list.'
        }
        onRetry={() => void query.refetch()}
      />
    )
  }

  if (query.isPending || usersQuery.isPending) {
    return <TaskLoadingView viewMode={viewMode} />
  }

  if (usersQuery.isError) {
    return (
      <ErrorState
        message={
          usersQuery.error instanceof Error
            ? usersQuery.error.message
            : 'Could not retrieve the user list.'
        }
        onRetry={() => void usersQuery.refetch()}
      />
    )
  }

  if (!query.data || query.data.total === 0) {
    return hasActiveFilters ? (
      <EmptyState variant="no-results" onClearFilters={onClearFilters} />
    ) : (
      <EmptyState variant="empty" onCreateTask={onCreateTask} />
    )
  }

  return (
    <section
      aria-label="Task results"
      aria-busy={query.isFetching}
      className="relative min-w-0"
    >
      {query.isFetching && (
        <div
          role="status"
          aria-label="Updating tasks"
          className="absolute top-2 right-2 z-10 inline-flex items-center gap-1.5 rounded-md border border-border bg-background/90 px-2 py-1 text-xs text-muted-foreground shadow-sm"
        >
          <LoaderCircle className="size-3.5 animate-spin motion-reduce:animate-none" />
          <span className="sr-only">Updating tasks</span>
        </div>
      )}
      <div
        className={`space-y-3 transition-opacity duration-200 motion-reduce:transition-none ${
          query.isFetching ? 'opacity-60' : 'opacity-100'
        }`}
      >
        {viewMode === 'table' && (
          <TaskTable
            tasks={tasks}
            listKey={listKey}
            onViewTask={onViewTask}
            onEditTask={onEditTask}
            onDeleteTask={onDeleteTask}
            onStatusChange={handleQuickStatusChange}
          />
        )}

        {/* Keying the card list by listKey ensures page/filter changes do not animate every card, only add/remove within the active view. */}
        <div
          key={listKey}
          className={
            viewMode === 'grid'
              ? 'grid min-w-0 grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3'
              : 'grid min-w-0 grid-cols-1 gap-3 md:hidden'
          }
        >
          <AnimatePresence initial={false} mode="popLayout">
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onView={onViewTask}
                onEdit={onEditTask}
                onDelete={onDeleteTask}
                onStatusChange={handleQuickStatusChange}
              />
            ))}
          </AnimatePresence>
        </div>

        <TaskPagination
          currentPage={query.data.page}
          totalPages={query.data.totalPages}
          pageSize={query.data.pageSize}
          totalItems={query.data.total}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
        />
      </div>
    </section>
  )
})

export function DashboardPage() {
  const {
    filters,
    simulateError,
    setFilter,
    setSort,
    setPage,
    clearFilters,
    hasActiveFilters,
  } = useTaskFilters()
  const [viewMode, setViewMode] = useState<TaskViewMode>('table')

  useEffect(() => {
    type IdleWindow = Window & {
      requestIdleCallback?: (callback: () => void) => number
      cancelIdleCallback?: (handle: number) => void
    }
    const idleWindow = window as IdleWindow
    let idleHandle: number | undefined
    let timeoutHandle: ReturnType<typeof window.setTimeout> | undefined

    if (idleWindow.requestIdleCallback) {
      idleHandle = idleWindow.requestIdleCallback(preloadTaskFormDialog)
    } else {
      timeoutHandle = window.setTimeout(preloadTaskFormDialog, 0)
    }

    return () => {
      if (idleHandle !== undefined) {
        idleWindow.cancelIdleCallback?.(idleHandle)
      }
      if (timeoutHandle !== undefined) {
        window.clearTimeout(timeoutHandle)
      }
    }
  }, [])
  const {
    state: dialogs,
    openView,
    setDetailOpen,
    openCreate,
    openEdit,
    setFormOpen,
    openDelete,
    setDeleteOpen,
  } = useTaskDialogs()

  const handleSearchChange = useCallback(
    (value: string) => setFilter('search', value),
    [setFilter],
  )
  const handleStatusChange = useCallback(
    (value: TaskFilters['status']) => setFilter('status', value),
    [setFilter],
  )
  const handlePriorityChange = useCallback(
    (value: TaskFilters['priority']) => setFilter('priority', value),
    [setFilter],
  )
  const handleSortChange = useCallback(
    (value: TaskSortOption) =>
      setSort(SORT_FILTERS[value].sortBy, SORT_FILTERS[value].order),
    [setSort],
  )
  const handlePageSizeChange = useCallback(
    (value: TaskFilters['pageSize']) => setFilter('pageSize', value),
    [setFilter],
  )

  const selectedSort: TaskSortOption =
    filters.sortBy === 'createdAt'
      ? filters.order === 'desc'
        ? 'createdAt_desc'
        : 'createdAt_asc'
      : filters.order === 'desc'
        ? 'dueDate_desc'
        : 'dueDate_asc'

  return (
    <div className="min-h-screen min-w-0 bg-background text-foreground">
      <main className="mx-auto flex w-full min-w-0 max-w-6xl flex-col gap-4 px-4 pb-5 sm:gap-5 sm:px-6 sm:pb-6">
        <DashboardHeader
          onOpenCreate={openCreate}
          onPreloadForm={preloadTaskFormDialog}
        />

        <TaskStatsSection />

        <TaskFilterControls
          search={filters.search}
          onSearchChange={handleSearchChange}
          status={filters.status}
          onStatusChange={handleStatusChange}
          priority={filters.priority}
          onPriorityChange={handlePriorityChange}
          sort={selectedSort}
          onSortChange={handleSortChange}
          onClearFilters={clearFilters}
          hasActiveFilters={hasActiveFilters}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
        />

        <QueryErrorBoundary>
          <TaskResults
            filters={filters}
            simulateError={simulateError}
            viewMode={viewMode}
            hasActiveFilters={hasActiveFilters}
            onClearFilters={clearFilters}
            onCreateTask={openCreate}
            onPageChange={setPage}
            onPageSizeChange={handlePageSizeChange}
            onViewTask={openView}
            onEditTask={openEdit}
            onDeleteTask={openDelete}
          />
        </QueryErrorBoundary>
      </main>

      <TaskDetailDialog
        task={dialogs.viewingTask}
        open={dialogs.detailOpen}
        onOpenChange={setDetailOpen}
        onEdit={openEdit}
        onDelete={openDelete}
      />

      {dialogs.hasLoadedForm && (
        <Suspense
          fallback={
            <Dialog open={dialogs.formOpen} onOpenChange={setFormOpen}>
              <DialogContent
                className="max-h-[85dvh] content-start overflow-y-auto sm:max-w-lg"
                onCloseButtonPointerDown={(event) => event.preventDefault()}
              >
                <DialogTitle className="sr-only">Loading task form</DialogTitle>
                <Spinner className="min-h-32" />
              </DialogContent>
            </Dialog>
          }
        >
          <LazyTaskFormDialog
            key={dialogs.formSession}
            mode={dialogs.formMode}
            task={dialogs.editingTask}
            open={dialogs.formOpen}
            onOpenChange={setFormOpen}
          />
        </Suspense>
      )}

      <DeleteConfirmDialog
        task={dialogs.deletingTask}
        open={dialogs.deleteOpen}
        onOpenChange={setDeleteOpen}
      />
    </div>
  )
}

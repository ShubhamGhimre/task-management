import {
  lazy,
  memo,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import { m, useReducedMotion, useTransform } from 'framer-motion'
import { useIsFetching, useQueryClient } from '@tanstack/react-query'
import {
  Activity,
  CalendarClock,
  CircleCheck,
  ListTodo,
  LoaderCircle,
  Plus,
  RefreshCw,
  type LucideIcon,
} from 'lucide-react'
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
import { useAnimatedNumber } from '@/hooks/use-animated-number'
import { useThrottledCallback } from '@/hooks/use-throttled-callback'
import { cn } from 'cn'
import { useTaskDialogs } from '../hooks/use-task-dialogs'
import { useTaskFilters } from '../hooks/use-task-filters'
import { useUpdateTask } from '../hooks/use-task-mutations'
import { useTaskStats, useTasks } from '../hooks/use-tasks'
import { useUsers } from '../hooks/use-users'
import { queryKeys } from '../api/queryKeys'
import type {
  TaskFilters,
  TaskPriority,
  TaskStatus,
  TaskWithAssignee,
} from '../types'
import { TaskCard } from './task-card'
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

const LazyTaskDetailDialog = lazy(() =>
  import('./task-detail-dialog').then((module) => ({
    default: module.TaskDetailDialog,
  })),
)

const LazyDeleteConfirmDialog = lazy(() =>
  import('./delete-confirm-dialog').then((module) => ({
    default: module.DeleteConfirmDialog,
  })),
)

const DESKTOP_VIEW_QUERY = '(min-width: 48rem)'

function subscribeToDesktopView(onChange: () => void) {
  const mediaQuery = window.matchMedia(DESKTOP_VIEW_QUERY)
  mediaQuery.addEventListener('change', onChange)
  return () => mediaQuery.removeEventListener('change', onChange)
}

function getDesktopViewSnapshot() {
  return window.matchMedia(DESKTOP_VIEW_QUERY).matches
}

function useDesktopView() {
  return useSyncExternalStore(
    subscribeToDesktopView,
    getDesktopViewSnapshot,
    () => true,
  )
}

const SORT_FILTERS: Record<
  TaskSortOption,
  Pick<TaskFilters, 'sortBy' | 'order'>
> = {
  dueDate_asc: { sortBy: 'dueDate', order: 'asc' },
  dueDate_desc: { sortBy: 'dueDate', order: 'desc' },
  createdAt_desc: { sortBy: 'createdAt', order: 'desc' },
  createdAt_asc: { sortBy: 'createdAt', order: 'asc' },
}

const KANBAN_COLUMNS: Array<{ status: TaskStatus; label: string }> = [
  { status: 'todo', label: 'To Do' },
  { status: 'in_progress', label: 'In Progress' },
  { status: 'done', label: 'Done' },
]

function TaskLoadingView({
  viewMode,
  pageSize,
}: {
  viewMode: TaskViewMode
  pageSize: number
}) {
  const isDesktop = useDesktopView()

  return (
    <>
      {viewMode === 'table' && isDesktop && (
        <TaskTableSkeleton count={pageSize} />
      )}
      {(viewMode === 'grid' || !isDesktop || viewMode === 'kanban') && (
        <TaskCardSkeleton
          count={pageSize}
          gridMode={viewMode === 'grid' || (viewMode === 'kanban' && isDesktop)}
        />
      )}
    </>
  )
}

function TaskCountBadge() {
  const statsQuery = useTaskStats()

  return (
    <span className="inline-flex items-center rounded-md border border-border bg-muted/50 px-1.5 py-0.5 font-mono text-[11px] font-medium tabular-nums text-muted-foreground">
      {statsQuery.isPending || statsQuery.isError
        ? '—'
        : (statsQuery.data?.total ?? 0)}{' '}
      tasks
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
  const isDesktop = useDesktopView()
  const prefersReducedMotion = Boolean(useReducedMotion()) || !isDesktop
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
          <m.h1
            initial={prefersReducedMotion ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.35,
              delay: prefersReducedMotion ? 0 : 0.02,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="text-lg font-semibold tracking-tight text-foreground sm:text-xl"
          >
            Task Dashboard
          </m.h1>
          <m.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.35,
              delay: prefersReducedMotion ? 0 : 0.08,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="inline-flex"
          >
            <TaskCountBadge />
          </m.div>
        </div>
        <m.p
          initial={prefersReducedMotion ? false : { opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: prefersReducedMotion ? 0 : 0.35,
            delay: prefersReducedMotion ? 0 : 0.12,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="text-xs text-muted-foreground"
        >
          Active sprint queue and backlog triage
        </m.p>
      </div>

      <m.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: prefersReducedMotion ? 0 : 0.35,
          delay: prefersReducedMotion ? 0 : 0.18,
          ease: [0.16, 1, 0.3, 1],
        }}
        className="flex shrink-0 items-center gap-2"
      >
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
      </m.div>
    </header>
  )
})

type StatTone = 'total' | 'progress' | 'overdue' | 'done'

const STAT_TONES: Record<
  StatTone,
  { icon: string; accent: string; border: string; pulse?: boolean }
> = {
  total: {
    icon: 'bg-primary/10 text-primary',
    accent: 'bg-primary/60',
    border: 'hover:border-primary/40',
  },
  progress: {
    icon: 'bg-sky-500/10 text-sky-600 dark:text-sky-400',
    accent: 'bg-sky-500/60',
    border: 'hover:border-sky-500/40',
  },
  overdue: {
    icon: 'bg-destructive/10 text-destructive-text',
    accent: 'bg-destructive/60',
    border: 'hover:border-destructive/40',
    pulse: true,
  },
  done: {
    icon: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    accent: 'bg-emerald-500/60',
    border: 'hover:border-emerald-500/40',
  },
}

interface StatCardProps {
  label: string
  value: number | undefined
  icon: LucideIcon
  tone: StatTone
  index: number
  pending: boolean
  failed: boolean
}

const StatCard = memo(function StatCard({
  label,
  value,
  icon: Icon,
  tone,
  index,
  pending,
  failed,
}: StatCardProps) {
  const isDesktop = useDesktopView()
  const prefersReducedMotion = Boolean(useReducedMotion()) || !isDesktop
  const animatedValue = useAnimatedNumber(value ?? 0, !prefersReducedMotion)
  const displayValue = useTransform(animatedValue, (latest) => Math.round(latest))
  const styles = STAT_TONES[tone]

  return (
    <m.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: prefersReducedMotion ? 0 : 0.4,
        delay: prefersReducedMotion ? 0 : 0.08 + index * 0.07,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={cn(
        'group relative min-w-0 overflow-hidden rounded-lg border border-border bg-card px-3 py-2.5 transition-[border-color,box-shadow] duration-200 hover:shadow-sm',
        styles.border,
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="truncate text-xs text-muted-foreground">{label}</p>
        <span
          className={cn(
            'flex size-6 shrink-0 items-center justify-center rounded-md transition-transform duration-200 group-hover:scale-110 motion-reduce:transform-none',
            styles.icon,
          )}
        >
          <Icon
            aria-hidden="true"
            className={cn(
              'size-3.5',
              styles.pulse && 'stat-icon-pulse motion-reduce:animate-none',
            )}
          />
        </span>
      </div>
      {pending ? (
        <div
          aria-label={`Loading ${label.toLowerCase()}`}
          className="mt-1 h-6 w-10 animate-pulse rounded bg-muted motion-reduce:animate-none"
        />
      ) : failed ? (
        <p aria-label={`${label} unavailable`} className="mt-1 font-mono text-lg font-semibold tabular-nums text-muted-foreground">
          —
        </p>
      ) : (
        <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-foreground">
          <m.span>{displayValue}</m.span>
        </p>
      )}
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 opacity-70 transition-transform duration-300 group-hover:scale-x-100 motion-reduce:scale-x-100 motion-reduce:transition-none',
          styles.accent,
        )}
      />
    </m.div>
  )
})

const TaskStatsSection = memo(function TaskStatsSection() {
  const statsQuery = useTaskStats()

  const cards: Array<{
    label: string
    value: number | undefined
    icon: LucideIcon
    tone: StatTone
  }> = [
    {
      label: 'Total tasks',
      value: statsQuery.data?.total,
      icon: ListTodo,
      tone: 'total',
    },
    {
      label: 'In progress',
      value: statsQuery.data?.inProgress,
      icon: Activity,
      tone: 'progress',
    },
    {
      label: 'Overdue',
      value: statsQuery.data?.overdue,
      icon: CalendarClock,
      tone: 'overdue',
    },
    {
      label: 'Completed',
      value: statsQuery.data?.done,
      icon: CircleCheck,
      tone: 'done',
    },
  ]

  return (
    <section
      aria-label="Task statistics"
      className="grid min-w-0 grid-cols-2 gap-2 sm:grid-cols-4"
    >
      {statsQuery.isError && (
        <div
          role="alert"
          className="col-span-full flex items-center justify-between gap-2 rounded-md border border-destructive/30 bg-destructive/5 px-2.5 py-1.5 text-xs text-destructive-text"
        >
          <span>Statistics are temporarily unavailable.</span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-6 px-2 text-xs"
            onClick={() => void statsQuery.refetch()}
          >
            Retry
          </Button>
        </div>
      )}
      {cards.map((card, index) => (
        <StatCard
          key={card.label}
          {...card}
          index={index}
          pending={statsQuery.isPending}
          failed={statsQuery.isError}
        />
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
  const isDesktop = useDesktopView()
  const showKanban = viewMode === 'kanban' && isDesktop

  // Keep the prior page visible while filtered queries load instead of suspending the list.
  const query = useTasks({
    ...filters,
    page: showKanban ? 1 : filters.page,
    pageSize: showKanban ? 50 : filters.pageSize,
    simulateError,
  })
  const usersQuery = useUsers()
  const { mutate: updateTask } = useUpdateTask({ toastOnSuccess: true })
  const prefersReducedMotion = Boolean(useReducedMotion()) || !isDesktop

  const handleQuickUpdate = useCallback(
    (
      task: TaskWithAssignee,
      changes: { status?: TaskStatus; priority?: TaskPriority },
    ) => {
      updateTask({
        id: task.id,
        values: {
          title: task.title,
          description: task.description,
          status: changes.status ?? task.status,
          priority: changes.priority ?? task.priority,
          dueDate: task.dueDate,
          assignedUserId: task.assignedUserId,
        },
      })
    },
    [updateTask],
  )
  const handleQuickStatusChange = useCallback(
    (task: TaskWithAssignee, status: TaskStatus) =>
      handleQuickUpdate(task, { status }),
    [handleQuickUpdate],
  )
  const handleQuickPriorityChange = useCallback(
    (task: TaskWithAssignee, priority: TaskPriority) =>
      handleQuickUpdate(task, { priority }),
    [handleQuickUpdate],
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
  const renderTaskCard = (task: TaskWithAssignee) => (
    <TaskCard
      key={task.id}
      task={task}
      prefersReducedMotion={prefersReducedMotion}
      onView={onViewTask}
      onEdit={onEditTask}
      onDelete={onDeleteTask}
      onStatusChange={handleQuickStatusChange}
      onPriorityChange={handleQuickPriorityChange}
    />
  )

  const clampedPageRef = useRef<number | null>(null)

  useEffect(() => {
    if (!query.data) return
    const targetPage = Math.max(1, query.data.totalPages)
    if (filters.page > targetPage) {
      if (clampedPageRef.current === filters.page) return
      clampedPageRef.current = filters.page
      onPageChange(targetPage)
      return
    }
    clampedPageRef.current = null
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

  if (query.isPending) {
    return <TaskLoadingView viewMode={viewMode} pageSize={filters.pageSize} />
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
      <m.div
        key={viewMode}
        initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: prefersReducedMotion ? 0 : 0.24,
          ease: [0.16, 1, 0.3, 1],
        }}
      >
        <div
          className={`space-y-3 transition-opacity duration-200 motion-reduce:transition-none ${
            query.isFetching ? 'opacity-60' : 'opacity-100'
          }`}
        >
          {viewMode === 'table' && isDesktop && (
            <TaskTable
              tasks={tasks}
              onViewTask={onViewTask}
              onEditTask={onEditTask}
              onDeleteTask={onDeleteTask}
              onStatusChange={handleQuickStatusChange}
              onPriorityChange={handleQuickPriorityChange}
            />
          )}

          {(viewMode === 'grid' || !isDesktop) && (
            <div
              className={
                viewMode === 'grid' || (viewMode === 'kanban' && !isDesktop)
                  ? 'grid min-w-0 grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3'
                  : 'grid min-w-0 grid-cols-1 gap-3 md:hidden'
              }
            >
              {tasks.map(renderTaskCard)}
            </div>
          )}

          {showKanban && (
            <div className="grid min-w-0 grid-cols-1 gap-3 md:grid-cols-3">
              {KANBAN_COLUMNS.map((column) => {
                const columnTasks = tasks.filter(
                  (task) => task.status === column.status,
                )
                return (
                  <section
                    key={column.status}
                    aria-label={`${column.label} tasks`}
                    className="min-w-0 rounded-lg border border-border bg-muted/20 p-3"
                  >
                    <header className="mb-3 flex items-center justify-between gap-2">
                      <h2 className="text-sm font-semibold text-foreground">
                        {column.label}
                      </h2>
                      <span className="rounded-md border border-border bg-card px-1.5 py-0.5 font-mono text-xs tabular-nums text-muted-foreground">
                        {columnTasks.length}
                      </span>
                    </header>
                    <div className="flex min-h-24 flex-col gap-2">
                      {columnTasks.length > 0 ? (
                        columnTasks.map(renderTaskCard)
                      ) : (
                        <p className="rounded-md border border-dashed border-border px-3 py-5 text-center text-xs text-muted-foreground">
                          No tasks
                        </p>
                      )}
                    </div>
                  </section>
                )
              })}
            </div>
          )}

          {!showKanban && (
            <TaskPagination
              currentPage={query.data.page}
              totalPages={query.data.totalPages}
              pageSize={query.data.pageSize}
              totalItems={query.data.total}
              onPageChange={onPageChange}
              onPageSizeChange={onPageSizeChange}
            />
          )}
        </div>
      </m.div>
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

        <QueryErrorBoundary resetKeys={[filters, simulateError]}>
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

      {dialogs.viewingTask && (
        <Suspense fallback={null}>
          <LazyTaskDetailDialog
            task={dialogs.viewingTask}
            open={dialogs.detailOpen}
            onOpenChange={setDetailOpen}
            onEdit={openEdit}
            onDelete={openDelete}
          />
        </Suspense>
      )}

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

      {dialogs.deletingTask && (
        <Suspense fallback={null}>
          <LazyDeleteConfirmDialog
            task={dialogs.deletingTask}
            open={dialogs.deleteOpen}
            onOpenChange={setDeleteOpen}
          />
        </Suspense>
      )}
    </div>
  )
}

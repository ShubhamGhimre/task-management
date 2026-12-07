import { useState } from 'react'
import { Plus } from 'lucide-react'
import { EmptyState } from '@/components/empty-state'
import { ErrorState } from '@/components/error-state'
import { ModeToggle } from '@/components/mode-toggle'
import { TaskCardSkeleton } from '@/components/task-card-skeleton'
import { TaskTableSkeleton } from '@/components/task-table-skeleton'
import { Button } from '@/components/ui/button'
import { cn } from 'cn'
import { SAMPLE_TASKS } from '../sample-data'
import type { Task, TaskPriority, TaskStatus } from '../types'
import { DeleteConfirmDialog } from './delete-confirm-dialog'
import { TaskCard } from './task-card'
import { TaskDetailDialog } from './task-detail-dialog'
import {
  TaskFilters,
  type TaskSortOption,
  type TaskViewMode,
} from './task-filters'
import { TaskFormDialog } from './task-form-dialog'
import { TaskPagination } from './task-pagination'
import { TaskTable } from './task-table'

// TODO: Remove temporary dev-only preview states once real query/filter state is wired.
type DashboardPreviewState =
  | 'loaded'
  | 'loading'
  | 'empty'
  | 'no-results'
  | 'error'

const PREVIEW_STATES: { value: DashboardPreviewState; label: string }[] = [
  { value: 'loaded', label: 'Loaded' },
  { value: 'loading', label: 'Loading' },
  { value: 'empty', label: 'Empty' },
  { value: 'no-results', label: 'No Results' },
  { value: 'error', label: 'Error' },
]

export function DashboardPage() {
  // TODO: Remove temporary dev-only state toggle before production release.
  const [previewState, setPreviewState] =
    useState<DashboardPreviewState>('loaded')

  const [viewMode, setViewMode] = useState<TaskViewMode>('table')

  // Local UI control state only (real filtering/sorting will be wired later).
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<TaskStatus | 'all'>('all')
  const [priority, setPriority] = useState<TaskPriority | 'all'>('all')
  const [sort, setSort] = useState<TaskSortOption>('dueDate_asc')

  const [detailOpen, setDetailOpen] = useState(false)
  const [viewingTask, setViewingTask] = useState<Task | null>(null)

  const [formOpen, setFormOpen] = useState(false)
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create')
  const [editingTask, setEditingTask] = useState<Task | null>(null)

  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deletingTask, setDeletingTask] = useState<Task | null>(null)

  const handleResetFilters = () => {
    setSearch('')
    setStatus('all')
    setPriority('all')
    setSort('dueDate_asc')
  }

  const handleOpenView = (task: Task) => {
    setViewingTask(task)
    setDetailOpen(true)
  }

  const handleOpenCreate = () => {
    setFormMode('create')
    setEditingTask(null)
    setFormOpen(true)
  }

  const handleOpenEdit = (task: Task) => {
    setFormMode('edit')
    setEditingTask(task)
    setFormOpen(true)
  }

  const handleOpenDelete = (task: Task) => {
    setDeletingTask(task)
    setDeleteOpen(true)
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <main className="mx-auto flex w-full min-w-0 max-w-6xl flex-col gap-4 px-4 py-5 sm:gap-5 sm:px-6 sm:py-6">
        <header className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-semibold tracking-tight text-foreground sm:text-xl">
                Task Dashboard
              </h1>
              <span className="inline-flex items-center rounded-md border border-border bg-muted/50 px-1.5 py-0.5 font-mono text-[11px] font-medium tabular-nums text-muted-foreground">
                {SAMPLE_TASKS.length} tasks
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              Active sprint queue and backlog triage
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <ModeToggle />
            <Button
              type="button"
              onClick={handleOpenCreate}
              className="flex-1 sm:flex-initial"
            >
              <Plus className="size-4" />
              New Task
            </Button>
          </div>
        </header>

        {/* TODO: Remove temporary dev-only state toggle once real data fetching is implemented. */}
        <div
          role="group"
          aria-label="Preview UI states"
          className="flex flex-wrap items-center gap-2 rounded-lg border border-dashed border-border bg-muted/30 px-3 py-2"
        >
          <span className="font-mono text-[11px] text-muted-foreground">
            State preview (TODO: remove):
          </span>
          <div className="flex flex-wrap items-center gap-1">
            {PREVIEW_STATES.map((state) => (
              <Button
                key={state.value}
                type="button"
                size="xs"
                variant={previewState === state.value ? 'default' : 'ghost'}
                onClick={() => setPreviewState(state.value)}
              >
                {state.label}
              </Button>
            ))}
          </div>
        </div>

        <TaskFilters
          search={search}
          onSearchChange={setSearch}
          status={status}
          onStatusChange={setStatus}
          priority={priority}
          onPriorityChange={setPriority}
          sort={sort}
          onSortChange={setSort}
          onClearFilters={handleResetFilters}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
        />

        {previewState === 'loading' && (
          <>
            {viewMode === 'table' && <TaskTableSkeleton />}
            <TaskCardSkeleton gridMode={viewMode === 'grid'} />
          </>
        )}

        {previewState === 'empty' && (
          <EmptyState variant="empty" onCreateTask={handleOpenCreate} />
        )}

        {previewState === 'no-results' && (
          <EmptyState
            variant="no-results"
            onClearFilters={handleResetFilters}
          />
        )}

        {previewState === 'error' && <ErrorState />}

        {previewState === 'loaded' && (
          <div className="space-y-3">
            {viewMode === 'table' && (
              <TaskTable
                tasks={SAMPLE_TASKS}
                onViewTask={handleOpenView}
                onEditTask={handleOpenEdit}
                onDeleteTask={handleOpenDelete}
              />
            )}

            <div
              className={cn(
                'grid grid-cols-1 gap-3',
                viewMode === 'grid'
                  ? 'md:grid-cols-2 lg:grid-cols-3'
                  : 'md:hidden',
              )}
            >
              {SAMPLE_TASKS.map((task, index) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  index={index}
                  onView={handleOpenView}
                  onEdit={handleOpenEdit}
                  onDelete={handleOpenDelete}
                />
              ))}
            </div>

            <TaskPagination
              currentPage={1}
              totalPages={4}
              pageSize={10}
              totalItems={SAMPLE_TASKS.length}
            />
          </div>
        )}
      </main>

      <TaskDetailDialog
        task={viewingTask}
        open={detailOpen}
        onOpenChange={setDetailOpen}
        onEdit={handleOpenEdit}
        onDelete={handleOpenDelete}
      />

      <TaskFormDialog
        mode={formMode}
        task={editingTask}
        open={formOpen}
        onOpenChange={setFormOpen}
      />

      <DeleteConfirmDialog
        task={deletingTask}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
      />
    </div>
  )
}

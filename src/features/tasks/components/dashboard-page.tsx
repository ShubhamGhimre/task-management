import { useState } from 'react'
import { Plus } from 'lucide-react'
import { EmptyState } from '@/components/empty-state'
import { ErrorState } from '@/components/error-state'
import { ModeToggle } from '@/components/mode-toggle'
import { TaskCardSkeleton } from '@/components/task-card-skeleton'
import { TaskTableSkeleton } from '@/components/task-table-skeleton'
import { Button } from '@/components/ui/button'
import { SAMPLE_TASKS } from '../sample-data'
import type { Task } from '../types'
import { DeleteConfirmDialog } from './delete-confirm-dialog'
import { TaskCard } from './task-card'
import { TaskFilters } from './task-filters'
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

  const [formOpen, setFormOpen] = useState(false)
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create')
  const [editingTask, setEditingTask] = useState<Task | null>(null)

  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deletingTask, setDeletingTask] = useState<Task | null>(null)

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
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Task Dashboard
            </h1>
            <p className="text-sm text-muted-foreground">
              Track team priorities, due dates, and progress across active
              workstreams.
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
          aria-label="Preview UI states"
          className="flex flex-wrap items-center gap-2 rounded-xl border border-dashed border-border bg-muted/40 px-3 py-2.5"
        >
          <span className="text-xs font-medium text-muted-foreground">
            Dev state preview (TODO: remove):
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {PREVIEW_STATES.map((state) => (
              <Button
                key={state.value}
                type="button"
                size="xs"
                variant={previewState === state.value ? 'default' : 'outline'}
                onClick={() => setPreviewState(state.value)}
              >
                {state.label}
              </Button>
            ))}
          </div>
        </div>

        <TaskFilters />

        {previewState === 'loading' && (
          <>
            <TaskTableSkeleton />
            <TaskCardSkeleton />
          </>
        )}

        {previewState === 'empty' && (
          <EmptyState variant="empty" onCreateTask={handleOpenCreate} />
        )}

        {previewState === 'no-results' && <EmptyState variant="no-results" />}

        {previewState === 'error' && <ErrorState />}

        {previewState === 'loaded' && (
          <div className="space-y-4">
            <TaskTable
              tasks={SAMPLE_TASKS}
              onEditTask={handleOpenEdit}
              onDeleteTask={handleOpenDelete}
            />

            <div className="space-y-3 md:hidden">
              {SAMPLE_TASKS.map((task, index) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  index={index}
                  onEdit={handleOpenEdit}
                  onDelete={handleOpenDelete}
                />
              ))}
            </div>

            <TaskPagination
              currentPage={1}
              totalPages={3}
              pageSize={SAMPLE_TASKS.length}
              totalItems={24}
            />
          </div>
        )}
      </main>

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

import { ClipboardList, Plus, RotateCcw, SearchX } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface EmptyStateProps {
  variant?: 'empty' | 'no-results'
  onCreateTask?: () => void
  onClearFilters?: () => void
}

export function EmptyState({
  variant = 'empty',
  onCreateTask,
  onClearFilters,
}: EmptyStateProps) {
  const isNoResults = variant === 'no-results'
  const Icon = isNoResults ? SearchX : ClipboardList

  return (
    <div
      role="status"
      className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-card px-6 py-12 text-center"
    >
      <div className="mb-3 flex size-10 items-center justify-center rounded-lg border border-border bg-muted/50 text-muted-foreground">
        <Icon aria-hidden="true" className="size-5" />
      </div>

      <h2 className="text-sm font-medium text-foreground">
        {isNoResults ? 'No matching tasks' : 'No tasks in queue'}
      </h2>

      <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted-foreground">
        {isNoResults
          ? 'Try adjusting your search or filter criteria.'
          : 'Create a task to start tracking priorities and due dates.'}
      </p>

      <div className="mt-4">
        {isNoResults ? (
          <Button type="button" variant="outline" size="sm" onClick={onClearFilters}>
            <RotateCcw className="size-3.5" />
            Reset filters
          </Button>
        ) : (
          <Button type="button" size="sm" onClick={onCreateTask}>
            <Plus className="size-3.5" />
            Create task
          </Button>
        )}
      </div>
    </div>
  )
}

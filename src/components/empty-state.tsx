import { ClipboardList, Plus, SearchX, X } from 'lucide-react'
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
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center">
      <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <Icon aria-hidden="true" className="size-6" />
      </div>

      <h2 className="text-base font-medium text-foreground">
        {isNoResults ? 'No matching tasks found' : 'No tasks yet'}
      </h2>

      <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
        {isNoResults
          ? 'No results match your current search or filter selections. Try adjusting or clearing your filters.'
          : 'Get started by creating your first task to track priorities, due dates, and assignees.'}
      </p>

      <div className="mt-5">
        {isNoResults ? (
          <Button type="button" variant="outline" onClick={onClearFilters}>
            <X className="size-4" />
            Clear filters
          </Button>
        ) : (
          <Button type="button" onClick={onCreateTask}>
            <Plus className="size-4" />
            Create task
          </Button>
        )}
      </div>
    </div>
  )
}

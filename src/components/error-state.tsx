import { AlertCircle, RotateCw } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'

interface ErrorStateProps {
  title?: string
  message?: string
  onRetry?: () => void
}

export function ErrorState({
  title = 'Failed to load tasks',
  message = 'Could not retrieve the task list. Check your connection and retry.',
  onRetry,
}: ErrorStateProps) {
  return (
    <Alert
      variant="destructive"
      className="flex flex-col gap-3 rounded-lg px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-3">
        <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        <div className="space-y-0.5">
          <AlertTitle className="text-sm font-medium">{title}</AlertTitle>
          <AlertDescription className="text-xs leading-relaxed">
            {message}
          </AlertDescription>
        </div>
      </div>

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onRetry}
        className="w-full shrink-0 sm:w-auto"
      >
        <RotateCw className="size-3.5" />
        Try again
      </Button>
    </Alert>
  )
}

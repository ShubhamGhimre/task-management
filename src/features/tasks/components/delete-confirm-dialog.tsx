import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { Task } from '../types'

interface DeleteConfirmDialogProps {
  task?: Task | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm?: () => void
}

export function DeleteConfirmDialog({
  task,
  open,
  onOpenChange,
  onConfirm,
}: DeleteConfirmDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-md">
        <DialogHeader className="gap-1.5">
          <DialogTitle className="text-base font-semibold">
            Delete task
          </DialogTitle>
          <DialogDescription className="text-xs leading-relaxed text-muted-foreground">
            This will permanently remove{' '}
            {task?.id && (
              <span className="font-mono text-[11px] text-foreground">
                {task.id}
              </span>
            )}{' '}
            <span className="font-medium text-foreground">
              {task?.title ? `"${task.title}"` : 'this task'}
            </span>
            . This action cannot be undone.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="sm:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={() => {
              onConfirm?.()
              onOpenChange(false)
            }}
          >
            Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

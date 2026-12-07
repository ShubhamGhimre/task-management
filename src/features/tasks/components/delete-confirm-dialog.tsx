import { useCallback, useEffect, useRef } from 'react'
import { LoaderCircle } from 'lucide-react'
import { DialogIntro } from '@/components/dialog-intro'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { ApiError } from '../api/http'
import { useDeleteTask } from '../hooks/use-task-mutations'
import type { TaskWithAssignee } from '../types'

interface DeleteConfirmDialogProps {
  task?: TaskWithAssignee | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function DeleteConfirmDialog({
  task,
  open,
  onOpenChange,
}: DeleteConfirmDialogProps) {
  const deleteMutation = useDeleteTask()
  const deletingRef = useRef(false)
  const isOpenRef = useRef(open)

  useEffect(() => {
    isOpenRef.current = open
  }, [open])

  const handleConfirmDelete = useCallback(async () => {
    if (!task || deletingRef.current || deleteMutation.isPending) return
    deletingRef.current = true

    try {
      await deleteMutation.mutateAsync(task.id)
      if (isOpenRef.current) {
        onOpenChange(false)
      }
    } catch (error) {
      if (
        isOpenRef.current &&
        error instanceof ApiError &&
        error.status === 404
      ) {
        onOpenChange(false)
      }
    } finally {
      deletingRef.current = false
    }
  }, [deleteMutation, onOpenChange, task])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-md">
        <DialogIntro delay={0.03}>
          <DialogHeader className="gap-1.5">
            <DialogTitle className="text-base font-semibold">
              Delete task
            </DialogTitle>
            <DialogDescription className="text-xs leading-relaxed text-muted-foreground">
              This will permanently remove{' '}
              <span className="font-medium text-foreground">
                <span className="wrap-break-word">
                  {task?.title ? `"${task.title}"` : 'this task'}
                </span>
              </span>
              . This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
        </DialogIntro>

        <DialogIntro delay={0.09}>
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
            disabled={deleteMutation.isPending}
            onClick={() => void handleConfirmDelete()}
          >
            {deleteMutation.isPending && (
              <LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" />
            )}
            Delete
          </Button>
        </DialogFooter>
        </DialogIntro>
      </DialogContent>
    </Dialog>
  )
}

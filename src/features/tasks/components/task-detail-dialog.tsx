import { Calendar, Clock, Pencil, Trash2 } from 'lucide-react'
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
import { cn } from 'cn'
import type { TaskWithAssignee } from '../types'
import { formatTaskDate, getTaskDueDate } from '../utils'
import { PriorityBadge } from './priority-badge'
import { StatusBadge } from './status-badge'
import { preloadTaskFormDialog } from './task-form-dialog-loader'
import { UserAvatar } from './user-avatar'

interface TaskDetailDialogProps {
  task: TaskWithAssignee | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onEdit?: (task: TaskWithAssignee) => void
  onDelete?: (task: TaskWithAssignee) => void
}

export function TaskDetailDialog({
  task,
  open,
  onOpenChange,
  onEdit,
  onDelete,
}: TaskDetailDialogProps) {
  if (!task) return null

  const dueDate = getTaskDueDate(task)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-lg">
        <DialogIntro delay={0.03}>
          <DialogHeader className="gap-2 pr-6">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={task.status} />
              <PriorityBadge priority={task.priority} />
              {dueDate.overdue && (
                <span className="rounded bg-destructive/10 px-1.5 py-0.5 text-[11px] font-medium text-destructive-text">
                  Overdue
                </span>
              )}
            </div>
            <DialogTitle className="text-base leading-snug font-semibold text-foreground wrap-break-word">
              {task.title}
            </DialogTitle>
            <DialogDescription className="sr-only">
              Full details for {task.title}
            </DialogDescription>
          </DialogHeader>
        </DialogIntro>

        <DialogIntro delay={0.08}>
          <div className="space-y-4 py-1">
          <div className="space-y-1.5">
            <h3 className="text-xs font-medium text-muted-foreground">
              Description
            </h3>
            <p className="text-sm leading-relaxed whitespace-pre-wrap wrap-break-word text-foreground">
              {task.description || 'No description provided.'}
            </p>
          </div>

          <dl className="grid grid-cols-1 gap-3 border-t border-border pt-3.5 sm:grid-cols-3">
            <div className="space-y-1">
              <dt className="text-xs font-medium text-muted-foreground">
                Assignee
              </dt>
              <dd className="flex items-center gap-2 text-xs font-medium text-foreground">
                <UserAvatar name={task.assignedUserName} className="size-5 text-[10px]" />
                <span className="truncate">{task.assignedUserName}</span>
              </dd>
            </div>

            <div className="space-y-1">
              <dt className="text-xs font-medium text-muted-foreground">
                Due date
              </dt>
              <dd
                className={cn(
                  'flex items-center gap-1.5 font-mono text-xs tabular-nums',
                  dueDate.overdue
                    ? 'font-medium text-destructive-text'
                    : 'text-foreground',
                )}
              >
                <Calendar aria-hidden="true" className="size-3.5 shrink-0" />
                <span>{dueDate.label}</span>
              </dd>
            </div>

            <div className="space-y-1">
              <dt className="text-xs font-medium text-muted-foreground">
                Created
              </dt>
              <dd className="flex items-center gap-1.5 font-mono text-xs tabular-nums text-muted-foreground">
                <Clock aria-hidden="true" className="size-3.5 shrink-0" />
                <span>{formatTaskDate(task.createdAt)}</span>
              </dd>
            </div>
          </dl>
        </div>
        </DialogIntro>

        <DialogIntro delay={0.14}>
          <DialogFooter className="sm:justify-between">
          <Button
            type="button"
            variant="destructive"
            className="text-destructive-text hover:bg-destructive/10 hover:text-destructive-text"
            onClick={() => {
              onOpenChange(false)
              onDelete?.(task)
            }}
          >
            <Trash2 className="size-3.5" />
            Delete
          </Button>

          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Close
            </Button>
            <Button
              type="button"
              onMouseEnter={preloadTaskFormDialog}
              onFocus={preloadTaskFormDialog}
              onPointerDown={preloadTaskFormDialog}
              onClick={() => {
                onOpenChange(false)
                onEdit?.(task)
              }}
            >
              <Pencil className="size-3.5" />
              Edit task
            </Button>
          </div>
        </DialogFooter>
        </DialogIntro>
      </DialogContent>
    </Dialog>
  )
}

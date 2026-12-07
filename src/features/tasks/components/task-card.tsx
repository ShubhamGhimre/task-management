import { memo, useCallback } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { cn } from 'cn'
import type { TaskStatus, TaskWithAssignee } from '../types'
import { getTaskDueDate } from '../utils'
import { PriorityBadge } from './priority-badge'
import { StatusBadge } from './status-badge'
import { TaskActionsMenu } from './task-actions-menu'
import { UserAvatar } from './user-avatar'

interface TaskCardProps {
  task: TaskWithAssignee
  onView: (task: TaskWithAssignee) => void
  onEdit: (task: TaskWithAssignee) => void
  onDelete: (task: TaskWithAssignee) => void
  onStatusChange: (task: TaskWithAssignee, status: TaskStatus) => void
}

// Memoized with stable parent callbacks and no index prop so deleting or updating
// one card does not re-render unaffected cards.
export const TaskCard = memo(function TaskCard({
  task,
  onView,
  onEdit,
  onDelete,
  onStatusChange,
}: TaskCardProps) {
  const prefersReducedMotion = useReducedMotion()
  const dueDate = getTaskDueDate(task)
  const isDone = task.status === 'done'

  const handleStatusChange = useCallback(
    (nextStatus: TaskStatus) => onStatusChange(task, nextStatus),
    [onStatusChange, task],
  )

  return (
    <motion.article
      layout={!prefersReducedMotion}
      initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.98 }}
      transition={{
        duration: prefersReducedMotion ? 0 : 0.18,
        ease: [0.16, 1, 0.3, 1],
      }}
      className="flex flex-col justify-between gap-3 rounded-lg border border-border bg-card p-3.5 transition-colors hover:bg-muted/30"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1 space-y-1">
          <button
            type="button"
            onClick={() => onView(task)}
            className={cn(
              'line-clamp-1 rounded-sm text-left text-sm font-medium leading-snug hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none',
              isDone ? 'text-muted-foreground' : 'text-foreground',
            )}
          >
            {task.title}
          </button>
          <p className="line-clamp-1 text-xs leading-relaxed text-muted-foreground">
            {task.description}
          </p>
        </div>

        <TaskActionsMenu
          task={task}
          onView={onView}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      </div>

      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 border-t border-border/60 pt-2.5 text-xs">
        <StatusBadge
          status={task.status}
          taskTitle={task.title}
          onStatusChange={handleStatusChange}
        />
        <PriorityBadge priority={task.priority} />
        <span
          className={cn(
            'font-mono text-[11px] tabular-nums',
            dueDate.overdue
              ? 'font-medium text-destructive'
              : 'text-muted-foreground',
          )}
        >
          {dueDate.label}
          {dueDate.overdue && <span className="sr-only"> (Overdue)</span>}
        </span>
        <span className="ml-auto inline-flex min-w-0 items-center gap-1.5 text-muted-foreground">
          <UserAvatar
            name={task.assignedUserName}
            className="size-5 text-[10px]"
          />
          <span className="truncate text-xs text-foreground">
            {task.assignedUserName}
          </span>
        </span>
      </div>
    </motion.article>
  )
})

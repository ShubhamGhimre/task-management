import { motion, useReducedMotion } from 'framer-motion'
import { cn } from 'cn'
import type { Task } from '../types'
import { formatTaskDate, isTaskOverdue } from '../utils'
import { PriorityBadge } from './priority-badge'
import { StatusBadge } from './status-badge'
import { TaskActionsMenu } from './task-actions-menu'
import { UserAvatar } from './user-avatar'

interface TaskCardProps {
  task: Task
  index?: number
  onEdit: (task: Task) => void
  onDelete: (task: Task) => void
}

export function TaskCard({
  task,
  index = 0,
  onEdit,
  onDelete,
}: TaskCardProps) {
  const prefersReducedMotion = useReducedMotion()
  const overdue = isTaskOverdue(task)
  const isDone = task.status === 'done'

  return (
    <motion.article
      initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: prefersReducedMotion ? 0 : 0.16,
        delay: prefersReducedMotion ? 0 : Math.min(index * 0.015, 0.12),
        ease: [0.16, 1, 0.3, 1],
      }}
      className="px-3.5 py-3 transition-colors hover:bg-muted/30"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center gap-2">
            <span className="shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground">
              {task.id}
            </span>
          </div>
          <h3
            className={cn(
              'line-clamp-2 text-sm font-medium leading-snug',
              isDone ? 'text-muted-foreground' : 'text-foreground',
            )}
          >
            {task.title}
          </h3>
          <p className="truncate text-xs text-muted-foreground">
            {task.description}
          </p>
        </div>

        <TaskActionsMenu task={task} onEdit={onEdit} onDelete={onDelete} />
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs">
        <StatusBadge status={task.status} />
        <PriorityBadge priority={task.priority} />
        <span
          className={cn(
            'font-mono text-[11px] tabular-nums',
            overdue
              ? 'font-medium text-destructive'
              : 'text-muted-foreground',
          )}
        >
          {formatTaskDate(task.dueDate)}
          {overdue && <span className="sr-only"> (Overdue)</span>}
        </span>
        <span className="ml-auto inline-flex min-w-0 items-center gap-1.5 text-muted-foreground">
          <UserAvatar name={task.assignedUser} className="size-5 text-[10px]" />
          <span className="truncate text-xs text-foreground">
            {task.assignedUser}
          </span>
        </span>
      </div>
    </motion.article>
  )
}

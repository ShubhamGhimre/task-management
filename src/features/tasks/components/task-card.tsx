import { motion } from 'framer-motion'
import { AlertCircle, Calendar, User } from 'lucide-react'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { cn } from 'cn'
import type { Task } from '../types'
import { formatTaskDate, isTaskOverdue } from '../utils'
import { PriorityBadge } from './priority-badge'
import { StatusBadge } from './status-badge'
import { TaskActionsMenu } from './task-actions-menu'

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
  const overdue = isTaskOverdue(task)

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.18,
        delay: Math.min(index * 0.03, 0.2),
        ease: 'easeOut',
      }}
    >
      <Card size="sm" className="gap-3">
        <CardHeader className="gap-1.5">
          <CardTitle className="min-w-0 line-clamp-2 pr-1 text-sm font-medium text-foreground">
            {task.title}
          </CardTitle>
          <CardDescription className="min-w-0 line-clamp-2 text-xs text-muted-foreground">
            {task.description}
          </CardDescription>
          <CardAction>
            <TaskActionsMenu
              task={task}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          </CardAction>
        </CardHeader>

        <CardContent className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={task.status} />
            <PriorityBadge priority={task.priority} />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2.5 text-xs">
            <span
              className={cn(
                'inline-flex items-center gap-1.5',
                overdue
                  ? 'font-medium text-destructive'
                  : 'text-muted-foreground',
              )}
            >
              {overdue ? (
                <AlertCircle aria-hidden="true" className="size-3.5 shrink-0" />
              ) : (
                <Calendar aria-hidden="true" className="size-3.5 shrink-0" />
              )}
              <span>{formatTaskDate(task.dueDate)}</span>
              {overdue && <span className="sr-only">(Overdue)</span>}
            </span>

            <span className="inline-flex min-w-0 items-center gap-1.5 text-muted-foreground">
              <User aria-hidden="true" className="size-3.5 shrink-0" />
              <span className="truncate">{task.assignedUser}</span>
            </span>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

import { motion, useReducedMotion } from 'framer-motion'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn } from 'cn'
import type { Task } from '../types'
import { formatTaskDate, isTaskOverdue } from '../utils'
import { PriorityBadge } from './priority-badge'
import { StatusBadge } from './status-badge'
import { TaskActionsMenu } from './task-actions-menu'
import { UserAvatar } from './user-avatar'

interface TaskTableProps {
  tasks: Task[]
  onEditTask: (task: Task) => void
  onDeleteTask: (task: Task) => void
}

export function TaskTable({
  tasks,
  onEditTask,
  onDeleteTask,
}: TaskTableProps) {
  const prefersReducedMotion = useReducedMotion()

  return (
    <div className="hidden overflow-hidden rounded-lg border border-border bg-card md:block">
      <Table className="w-full table-fixed">
        <TableHeader>
          <TableRow className="h-9 bg-muted/40 hover:bg-muted/40">
            <TableHead className="w-24 pl-3.5 text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
              ID
            </TableHead>
            <TableHead className="w-auto text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
              Task
            </TableHead>
            <TableHead className="w-32 text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
              Status
            </TableHead>
            <TableHead className="w-24 text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
              Priority
            </TableHead>
            <TableHead className="w-32 text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
              Due Date
            </TableHead>
            <TableHead className="w-40 text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
              Assignee
            </TableHead>
            <TableHead className="w-11 pr-3 text-right">
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="divide-y divide-border">
          {tasks.map((task, index) => {
            const overdue = isTaskOverdue(task)
            const isDone = task.status === 'done'

            return (
              <motion.tr
                key={task.id}
                data-slot="table-row"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.16,
                  delay: prefersReducedMotion
                    ? 0
                    : Math.min(index * 0.015, 0.12),
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="transition-colors hover:bg-muted/40 has-aria-expanded:bg-muted/40"
              >
                <TableCell className="py-2.5 pr-2 pl-3.5 align-middle">
                  <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                    {task.id}
                  </span>
                </TableCell>
                <TableCell className="py-2.5 pr-3 align-middle">
                  <div className="min-w-0 space-y-0.5">
                    <p
                      className={cn(
                        'truncate text-sm font-medium leading-snug',
                        isDone ? 'text-muted-foreground' : 'text-foreground',
                      )}
                      title={task.title}
                    >
                      {task.title}
                    </p>
                    <p
                      className="truncate text-xs text-muted-foreground"
                      title={task.description}
                    >
                      {task.description}
                    </p>
                  </div>
                </TableCell>
                <TableCell className="px-2 py-2.5 align-middle">
                  <StatusBadge status={task.status} />
                </TableCell>
                <TableCell className="px-2 py-2.5 align-middle">
                  <PriorityBadge priority={task.priority} />
                </TableCell>
                <TableCell className="px-2 py-2.5 align-middle">
                  <span
                    className={cn(
                      'font-mono text-xs tabular-nums',
                      overdue
                        ? 'font-medium text-destructive'
                        : 'text-muted-foreground',
                    )}
                  >
                    {formatTaskDate(task.dueDate)}
                    {overdue && <span className="sr-only"> (Overdue)</span>}
                  </span>
                </TableCell>
                <TableCell className="px-2 py-2.5 align-middle">
                  <div className="flex min-w-0 items-center gap-2">
                    <UserAvatar
                      name={task.assignedUser}
                      className="size-5 text-[10px]"
                    />
                    <span
                      className="truncate text-xs text-foreground"
                      title={task.assignedUser}
                    >
                      {task.assignedUser}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="py-2.5 pr-3 pl-1 text-right align-middle">
                  <TaskActionsMenu
                    task={task}
                    onEdit={onEditTask}
                    onDelete={onDeleteTask}
                  />
                </TableCell>
              </motion.tr>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}

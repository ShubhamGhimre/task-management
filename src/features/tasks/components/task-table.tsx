import { motion } from 'framer-motion'
import { AlertCircle } from 'lucide-react'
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
  return (
    <div className="hidden overflow-hidden rounded-xl border border-border bg-card md:block">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/40 hover:bg-muted/40">
            <TableHead className="w-[42%] pl-4">Task</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Priority</TableHead>
            <TableHead>Due Date</TableHead>
            <TableHead>Assignee</TableHead>
            <TableHead className="w-14 pr-4 text-right">
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {tasks.map((task, index) => {
            const overdue = isTaskOverdue(task)

            return (
              <motion.tr
                key={task.id}
                data-slot="table-row"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.18,
                  delay: Math.min(index * 0.025, 0.2),
                  ease: 'easeOut',
                }}
                className="border-b transition-colors hover:bg-muted/50 has-aria-expanded:bg-muted/50"
              >
                <TableCell className="max-w-xs pl-4 lg:max-w-md">
                  <div className="min-w-0 space-y-0.5">
                    <p
                      className="truncate font-medium text-foreground"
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
                <TableCell>
                  <StatusBadge status={task.status} />
                </TableCell>
                <TableCell>
                  <PriorityBadge priority={task.priority} />
                </TableCell>
                <TableCell>
                  <span
                    className={cn(
                      'inline-flex items-center gap-1.5 text-sm',
                      overdue
                        ? 'font-medium text-destructive'
                        : 'text-muted-foreground',
                    )}
                  >
                    {overdue && (
                      <AlertCircle
                        aria-hidden="true"
                        className="size-3.5 shrink-0"
                      />
                    )}
                    <span>{formatTaskDate(task.dueDate)}</span>
                    {overdue && <span className="sr-only">(Overdue)</span>}
                  </span>
                </TableCell>
                <TableCell className="text-sm text-foreground">
                  <span className="block max-w-36 truncate" title={task.assignedUser}>
                    {task.assignedUser}
                  </span>
                </TableCell>
                <TableCell className="pr-4 text-right">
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

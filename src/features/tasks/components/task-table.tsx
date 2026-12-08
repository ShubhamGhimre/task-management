import { memo, useCallback } from 'react'
import { m, useReducedMotion } from 'framer-motion'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn } from 'cn'
import type { TaskPriority, TaskStatus, TaskWithAssignee } from '../types'
import { getTaskDueDate } from '../utils'
import { PriorityBadge } from './priority-badge'
import { StatusBadge } from './status-badge'
import { TaskActionsMenu } from './task-actions-menu'
import { UserAvatar } from './user-avatar'

interface TaskRowProps {
  task: TaskWithAssignee
  prefersReducedMotion: boolean
  onViewTask: (task: TaskWithAssignee) => void
  onEditTask: (task: TaskWithAssignee) => void
  onDeleteTask: (task: TaskWithAssignee) => void
  onStatusChange: (task: TaskWithAssignee, status: TaskStatus) => void
  onPriorityChange: (task: TaskWithAssignee, priority: TaskPriority) => void
}

// Memoized with stable parent callbacks and no index prop so deleting or updating
// one row does not re-render unaffected rows.
const TaskRow = memo(function TaskRow({
  task,
  prefersReducedMotion,
  onViewTask,
  onEditTask,
  onDeleteTask,
  onStatusChange,
  onPriorityChange,
}: TaskRowProps) {
  const dueDate = getTaskDueDate(task)
  const isDone = task.status === 'done'

  const handleStatusChange = useCallback(
    (nextStatus: TaskStatus) => onStatusChange(task, nextStatus),
    [onStatusChange, task],
  )
  const handlePriorityChange = useCallback(
    (nextPriority: TaskPriority) => onPriorityChange(task, nextPriority),
    [onPriorityChange, task],
  )

  return (
    <m.tr
      initial={prefersReducedMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.18, ease: 'easeOut' }}
      className="transition-colors hover:bg-muted/40 has-aria-expanded:bg-muted/40"
    >
      <TableCell className="py-2.5 pr-3 pl-3.5 align-middle">
        <div className="min-w-0 space-y-0.5">
          <button
            type="button"
            onClick={() => onViewTask(task)}
            title={task.title}
            className={cn(
              'block w-full truncate rounded-sm text-left text-sm font-medium leading-snug hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none',
              isDone ? 'text-muted-foreground' : 'text-foreground',
            )}
          >
            {task.title}
          </button>
          <p
            className="line-clamp-1 text-xs text-muted-foreground"
            title={task.description}
          >
            {task.description}
          </p>
        </div>
      </TableCell>
      <TableCell className="px-2 py-2.5 align-middle">
        <StatusBadge
          status={task.status}
          taskTitle={task.title}
          onStatusChange={handleStatusChange}
        />
      </TableCell>
      <TableCell className="px-2 py-2.5 align-middle">
        <PriorityBadge
          priority={task.priority}
          taskTitle={task.title}
          onPriorityChange={handlePriorityChange}
        />
      </TableCell>
      <TableCell className="px-2 py-2.5 align-middle">
        <span
          className={cn(
            'font-mono text-xs tabular-nums',
            dueDate.overdue
              ? 'font-medium text-destructive-text'
              : 'text-muted-foreground',
          )}
        >
          {dueDate.label}
          {dueDate.overdue && <span className="sr-only"> (Overdue)</span>}
        </span>
      </TableCell>
      <TableCell className="px-2 py-2.5 align-middle">
        <div className="flex min-w-0 items-center gap-2">
          <UserAvatar
            name={task.assignedUserName}
            className="size-5 text-[10px]"
          />
          <span
            className="truncate text-xs text-foreground"
            title={task.assignedUserName}
          >
            {task.assignedUserName}
          </span>
        </div>
      </TableCell>
      <TableCell className="py-2.5 pr-3 pl-1 text-right align-middle">
        <TaskActionsMenu
          task={task}
          onView={onViewTask}
          onEdit={onEditTask}
          onDelete={onDeleteTask}
        />
      </TableCell>
    </m.tr>
  )
})

interface TaskTableProps {
  tasks: TaskWithAssignee[]
  onViewTask: (task: TaskWithAssignee) => void
  onEditTask: (task: TaskWithAssignee) => void
  onDeleteTask: (task: TaskWithAssignee) => void
  onStatusChange: (task: TaskWithAssignee, status: TaskStatus) => void
  onPriorityChange: (task: TaskWithAssignee, priority: TaskPriority) => void
}

// Memoized so opening/closing dialogs or typing in search before debounce does not re-render the table.
export const TaskTable = memo(function TaskTable({
  tasks,
  onViewTask,
  onEditTask,
  onDeleteTask,
  onStatusChange,
  onPriorityChange,
}: TaskTableProps) {
  const prefersReducedMotion = Boolean(useReducedMotion())

  return (
    <div
      role="region"
      aria-label="Task table"
      tabIndex={0}
      className="table-scroll-area hidden  min-w-0 overflow-auto rounded-lg border border-border bg-card focus-visible:ring-2 focus-visible:ring-ring/50 md:block"
    >
      <Table
        containerClassName="overflow-visible"
        className="w-full min-w-176 table-fixed"
      >
        <TableCaption className="sr-only">
          Tasks with status, priority, due date, assignee, and actions
        </TableCaption>
        <TableHeader className="sticky top-0 z-10 bg-card">
          <TableRow className="h-9 bg-muted/40 hover:bg-muted/40">
            <TableHead className="w-auto pl-3.5 text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
              Task
            </TableHead>
            <TableHead className="w-36 text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
              Status
            </TableHead>
            <TableHead className="w-24 text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
              Priority
            </TableHead>
            <TableHead className="w-32 text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
              Due Date
            </TableHead>
            <TableHead className="w-44 text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
              Assignee
            </TableHead>
            <TableHead className="w-11 pr-3 text-right">
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="divide-y divide-border">
          {tasks.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              prefersReducedMotion={prefersReducedMotion}
              onViewTask={onViewTask}
              onEditTask={onEditTask}
              onDeleteTask={onDeleteTask}
              onStatusChange={onStatusChange}
              onPriorityChange={onPriorityChange}
            />
          ))}
        </TableBody>
      </Table>
    </div>
  )
})

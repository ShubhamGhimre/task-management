import { Eye, MoreHorizontal, Pencil, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { preloadTaskFormDialog } from './task-form-dialog-loader'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import type { TaskWithAssignee } from '../types'

interface TaskActionsMenuProps {
  task: TaskWithAssignee
  onView: (task: TaskWithAssignee) => void
  onEdit: (task: TaskWithAssignee) => void
  onDelete: (task: TaskWithAssignee) => void
}

export function TaskActionsMenu({
  task,
  onView,
  onEdit,
  onDelete,
}: TaskActionsMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="size-7 text-muted-foreground hover:text-foreground"
            aria-label={`Actions for ${task.title}`}
          />
        }
      >
        <MoreHorizontal className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-32">
        <DropdownMenuItem onClick={() => onView(task)}>
          <Eye className="size-3.5" />
          View
        </DropdownMenuItem>
        <DropdownMenuItem
          onMouseEnter={preloadTaskFormDialog}
          onFocus={preloadTaskFormDialog}
          onPointerDown={preloadTaskFormDialog}
          onClick={() => onEdit(task)}
        >
          <Pencil className="size-3.5" />
          Edit
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          onClick={() => onDelete(task)}
        >
          <Trash2 className="size-3.5" />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

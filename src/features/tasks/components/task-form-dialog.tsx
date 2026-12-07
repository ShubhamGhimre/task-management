import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { ASSIGNABLE_USERS } from '../sample-data'
import type { Task, TaskPriority, TaskStatus } from '../types'

const STATUS_OPTIONS: Record<TaskStatus, string> = {
  todo: 'To Do',
  in_progress: 'In Progress',
  done: 'Done',
}

const PRIORITY_OPTIONS: Record<TaskPriority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
}

const USER_OPTIONS: Record<string, string> = Object.fromEntries(
  ASSIGNABLE_USERS.map((user) => [user, user]),
)

interface FormFieldSlotProps {
  id: string
  label: string
  error?: string
  children: ReactNode
}

function FormFieldSlot({ id, label, error, children }: FormFieldSlotProps) {
  return (
    <div className="space-y-1">
      <Label
        htmlFor={id}
        className="text-xs font-medium text-muted-foreground"
      >
        {label}
      </Label>
      {children}
      <p
        aria-live="polite"
        className="min-h-4 text-[11px] text-destructive"
      >
        {error ?? ''}
      </p>
    </div>
  )
}

interface TaskFormDialogProps {
  mode: 'create' | 'edit'
  task?: Task | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave?: () => void
}

export function TaskFormDialog({
  mode,
  task,
  open,
  onOpenChange,
  onSave,
}: TaskFormDialogProps) {
  const isEdit = mode === 'edit'

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader className="gap-1">
          <DialogTitle className="flex items-center gap-2 text-base font-semibold">
            <span>{isEdit ? 'Edit task' : 'New task'}</span>
            {isEdit && task?.id && (
              <span className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[11px] font-normal tabular-nums text-muted-foreground">
                {task.id}
              </span>
            )}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            {isEdit
              ? 'Modify task metadata and save changes.'
              : 'Create a task with status, priority, and assignee.'}
          </DialogDescription>
        </DialogHeader>

        <form
          key={`${mode}-${task?.id ?? 'new'}-${String(open)}`}
          onSubmit={(event) => {
            event.preventDefault()
            onSave?.()
            onOpenChange(false)
          }}
          className="space-y-1 pt-1"
        >
          <FormFieldSlot id="task-title" label="Title">
            <Input
              id="task-title"
              name="title"
              defaultValue={isEdit ? (task?.title ?? '') : ''}
              placeholder="e.g. Audit API rate-limit headers"
              className="h-9"
            />
          </FormFieldSlot>

          <FormFieldSlot id="task-description" label="Description">
            <Textarea
              id="task-description"
              name="description"
              rows={3}
              defaultValue={isEdit ? (task?.description ?? '') : ''}
              placeholder="Scope, acceptance criteria, or technical notes..."
              className="text-sm"
            />
          </FormFieldSlot>

          <div className="grid grid-cols-1 gap-x-3 sm:grid-cols-2">
            <FormFieldSlot id="task-status" label="Status">
              <Select
                defaultValue={isEdit ? (task?.status ?? 'todo') : 'todo'}
                items={STATUS_OPTIONS}
              >
                <SelectTrigger
                  id="task-status"
                  className="h-9 w-full data-[size=default]:h-9"
                >
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(STATUS_OPTIONS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormFieldSlot>

            <FormFieldSlot id="task-priority" label="Priority">
              <Select
                defaultValue={isEdit ? (task?.priority ?? 'medium') : 'medium'}
                items={PRIORITY_OPTIONS}
              >
                <SelectTrigger
                  id="task-priority"
                  className="h-9 w-full data-[size=default]:h-9"
                >
                  <SelectValue placeholder="Select priority" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(PRIORITY_OPTIONS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormFieldSlot>
          </div>

          <div className="grid grid-cols-1 gap-x-3 sm:grid-cols-2">
            <FormFieldSlot id="task-due-date" label="Due date">
              <Input
                id="task-due-date"
                name="dueDate"
                type="date"
                defaultValue={isEdit ? (task?.dueDate ?? '') : ''}
                className="h-9 font-mono text-xs tabular-nums"
              />
            </FormFieldSlot>

            <FormFieldSlot id="task-assignee" label="Assignee">
              <Select
                defaultValue={isEdit ? (task?.assignedUser ?? '') : ''}
                items={USER_OPTIONS}
              >
                <SelectTrigger
                  id="task-assignee"
                  className="h-9 w-full data-[size=default]:h-9"
                >
                  <SelectValue placeholder="Select assignee" />
                </SelectTrigger>
                <SelectContent>
                  {ASSIGNABLE_USERS.map((user) => (
                    <SelectItem key={user} value={user}>
                      {user}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormFieldSlot>
          </div>

          <DialogFooter className="mt-2 sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit">
              {isEdit ? 'Save changes' : 'Save task'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { m } from 'framer-motion'
import { zodResolver } from '@hookform/resolvers/zod'
import { format, parseISO } from 'date-fns'
import { AlertCircle, CalendarDays, LoaderCircle } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import type { z } from 'zod'
import { DialogIntro } from '@/components/dialog-intro'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Calendar } from '@/components/ui/calendar'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { FilterSelect } from '@/components/filter-select'
import { Textarea } from '@/components/ui/textarea'
import { cn } from 'cn'
import { ApiError } from '../api/http'
import { useCreateTask, useUpdateTask } from '../hooks/use-task-mutations'
import { useSuspenseUsers } from '../hooks/use-users'
import { taskFormSchema } from '../schemas'
import type { Task, TaskFormValues, TaskPriority, TaskStatus } from '../types'
import { isTaskOverdue, toDateInputValue, toIsoDueDate } from '../utils'
import { PriorityBadge } from './priority-badge'
import { StatusBadge } from './status-badge'
import { UserAvatar } from './user-avatar'

type TaskFormInput = z.input<typeof taskFormSchema>

const MAX_DESCRIPTION_LENGTH = 500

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

const TASK_FORM_FIELDS = new Set<keyof TaskFormValues>([
  'title',
  'description',
  'status',
  'priority',
  'dueDate',
  'assignedUserId',
])

function isTaskFormField(field: string): field is keyof TaskFormValues {
  return TASK_FORM_FIELDS.has(field as keyof TaskFormValues)
}

function getInitialFormValues(
  mode: 'create' | 'edit',
  task?: Task | null,
): TaskFormInput {
  if (mode === 'edit' && task) {
    return {
      title: task.title,
      description: task.description ?? '',
      status: task.status,
      priority: task.priority,
      dueDate: toDateInputValue(task.dueDate),
      assignedUserId: task.assignedUserId,
    }
  }

  return {
    title: '',
    description: '',
    status: 'todo',
    priority: 'medium',
    dueDate: '',
    assignedUserId: '',
  }
}

interface ControlledSelectProps {
  value: string
  onChange: (value: string) => void
  onBlur: () => void
  items: Record<string, string>
  placeholder: string
  groupLabel: string
  triggerRef?: React.Ref<HTMLButtonElement>
  isClosingRef: React.RefObject<boolean>
  id?: string
  'aria-describedby'?: string
  'aria-invalid'?: boolean
}

function ControlledSelect({
  value,
  onChange,
  onBlur,
  items,
  placeholder,
  groupLabel,
  triggerRef,
  isClosingRef,
  id,
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
}: ControlledSelectProps) {
  const isOpenRef = useRef(false)

  return (
    <FilterSelect
      value={value}
      options={Object.entries(items).map(([optionValue, label]) => ({ value: optionValue, label }))}
      placeholder={placeholder}
      aria-label={groupLabel}
      groupLabel={groupLabel}
      triggerRef={triggerRef}
      id={id}
      aria-describedby={describedBy}
      aria-invalid={invalid}
      onBlur={() => {
        if (!isOpenRef.current && !isClosingRef.current) onBlur()
      }}
      onOpenChange={(nextOpen) => {
        isOpenRef.current = nextOpen
        if (!nextOpen && !isClosingRef.current) {
          onBlur()
        }
      }}
      onValueChange={(nextValue) => {
        onChange(nextValue)
      }}
      className="w-full"
    />
  )
}

interface AssigneeSelectFieldProps {
  value: string
  onChange: (value: string) => void
  onBlur: () => void
  triggerRef: React.Ref<HTMLButtonElement>
  isClosingRef: React.RefObject<boolean>
  id?: string
  'aria-describedby'?: string
  'aria-invalid'?: boolean
}

function AssigneeSelectField({
  value,
  onChange,
  onBlur,
  triggerRef,
  isClosingRef,
  id,
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
}: AssigneeSelectFieldProps) {
  const { data: users } = useSuspenseUsers()
  const userOptions = useMemo(
    () => Object.fromEntries(users.map((user) => [user.id, user.name])),
    [users],
  )

  return (
    <ControlledSelect
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      items={userOptions}
      placeholder="Select assignee"
      groupLabel="Assignee"
      triggerRef={triggerRef}
      isClosingRef={isClosingRef}
      id={id}
      aria-describedby={describedBy}
      aria-invalid={invalid}
    />
  )
}

interface TaskFormDialogProps {
  mode: 'create' | 'edit'
  task?: Task | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function TaskFormDialog({
  mode,
  task,
  open,
  onOpenChange,
}: TaskFormDialogProps) {
  const isEdit = mode === 'edit'
  const createMutation = useCreateTask()
  const updateMutation = useUpdateTask({ toastOnError: false })
  const isPending = createMutation.isPending || updateMutation.isPending

  const [serverError, setServerError] = useState<string | null>(null)
  const [discardConfirmOpen, setDiscardConfirmOpen] = useState(false)
  const [dueDatePopoverOpen, setDueDatePopoverOpen] = useState(false)
  const [isClosing, setIsClosing] = useState(false)

  const titleInputRef = useRef<HTMLInputElement | null>(null)
  const submittingRef = useRef(false)
  const wasOpenRef = useRef(false)
  const prevTargetKeyRef = useRef<string | null>(null)
  const isOpenRef = useRef(open)
  const isClosingRef = useRef(false)

  const setClosing = useCallback((closing: boolean) => {
    isClosingRef.current = closing
    setIsClosing(closing)
  }, [])

  useEffect(() => {
    isOpenRef.current = open
  }, [open])

  const form = useForm<TaskFormInput, unknown, TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    mode: 'onTouched',
    defaultValues: getInitialFormValues(mode, task),
  })

  // Reset only on dialog open or when switching to a different task/mode,
  // so background list refetches never overwrite in-progress edits.
  useEffect(() => {
    const activeTargetKey = `${mode}:${task?.id ?? 'new'}`
    const justOpened = open && !wasOpenRef.current
    const targetChanged = open && prevTargetKeyRef.current !== activeTargetKey

    wasOpenRef.current = open
    if (!open) {
      prevTargetKeyRef.current = null
      return
    }

    if (justOpened || targetChanged) {
      prevTargetKeyRef.current = activeTargetKey
      form.reset(getInitialFormValues(mode, task))
    }
  }, [form, mode, open, task])

  const descriptionValue =
    useWatch({
      control: form.control,
      name: 'description',
    }) ?? ''
  const [watchedDueDate, watchedStatus] = useWatch({
    control: form.control,
    name: ['dueDate', 'status'],
  })

  const showOverdueNotice = Boolean(
    watchedDueDate &&
      watchedStatus &&
      isTaskOverdue({ dueDate: watchedDueDate, status: watchedStatus }),
  )

  const { data: users } = useSuspenseUsers()
  const userNames = useMemo(
    () => new Map(users.map((user) => [user.id, user.name])),
    [users],
  )

  const handleDialogOpenChange = useCallback(
    (nextOpen: boolean) => {
      if (nextOpen) {
        setClosing(false)
        onOpenChange(true)
        return
      }

      setClosing(true)
      setDueDatePopoverOpen(false)
      if (form.formState.isDirty) {
        setDiscardConfirmOpen(true)
        return
      }

      onOpenChange(false)
    },
    [form.formState.isDirty, onOpenChange, setClosing],
  )

  const handleConfirmDiscard = useCallback(() => {
    setDiscardConfirmOpen(false)
    setServerError(null)
    setDueDatePopoverOpen(false)
    setClosing(true)
    onOpenChange(false)
  }, [onOpenChange, setClosing])

  const handleDiscardConfirmOpenChange = useCallback(
    (nextOpen: boolean) => {
      setDiscardConfirmOpen(nextOpen)
      if (!nextOpen) setClosing(false)
    },
    [setClosing],
  )

  const onValidSubmit = async (values: TaskFormValues) => {
    if (submittingRef.current || isPending) return
    submittingRef.current = true
    setServerError(null)

    const payload: TaskFormValues = {
      ...values,
      title: values.title.trim(),
      description: values.description.trim(),
      dueDate: toIsoDueDate(values.dueDate),
    }

    try {
      if (isEdit && task) {
        await updateMutation.mutateAsync({ id: task.id, values: payload })
        toast.success('Task updated')
      } else {
        await createMutation.mutateAsync(payload)
        toast.success('Task created')
      }

      if (isOpenRef.current) {
        onOpenChange(false)
      }
    } catch (error) {
      if (!isOpenRef.current) return

      if (error instanceof ApiError) {
        if (error.status === 404) {
          onOpenChange(false)
          return
        }

        if (error.fieldErrors && Object.keys(error.fieldErrors).length > 0) {
          let firstInvalidField: keyof TaskFormValues | null = null
          let hasUnmappedError = false

          for (const [field, message] of Object.entries(error.fieldErrors)) {
            if (isTaskFormField(field)) {
              form.setError(field, { type: 'server', message })
              if (!firstInvalidField) {
                firstInvalidField = field
              }
            } else {
              hasUnmappedError = true
            }
          }

          if (firstInvalidField) {
            form.setFocus(firstInvalidField)
          }
          if (hasUnmappedError) {
            setServerError(error.message)
          }
          return
        }

        setServerError(error.message || 'Something went wrong on the server.')
        return
      }

      setServerError(
        error instanceof Error && error.message
          ? error.message
          : 'Unable to reach the server. Please try again.',
      )
    } finally {
      submittingRef.current = false
    }
  }

  return (
    <>
      <Dialog open={open} onOpenChange={handleDialogOpenChange}>
        <DialogContent
          initialFocus={titleInputRef}
          className="max-h-[85dvh] content-start overflow-y-auto sm:max-w-lg"
          onCloseButtonPointerDown={(event) => event.preventDefault()}
        >
          <DialogIntro delay={0.03}>
            <DialogHeader className="gap-1">
              <DialogTitle className="text-base font-semibold">
                {isEdit ? 'Edit task' : 'New task'}
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                {isEdit
                  ? 'Modify task metadata and save changes.'
                  : 'Create a task with status, priority, and assignee.'}
              </DialogDescription>
            </DialogHeader>
          </DialogIntro>

          {!isClosing && serverError && (
            <DialogIntro delay={0.06}>
              <Alert variant="destructive">
                <AlertCircle />
                <AlertTitle>Unable to save task</AlertTitle>
                <AlertDescription>{serverError}</AlertDescription>
              </Alert>
            </DialogIntro>
          )}

          <DialogIntro delay={0.1}>
            <Form {...form}>
              <form
              noValidate
              onSubmit={(event) => void form.handleSubmit(onValidSubmit)(event)}
              className="space-y-3 pt-1"
            >
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem className="space-y-1.5">
                    <FormLabel suppressError={isClosing} className="text-xs font-medium text-muted-foreground">
                      Title
                    </FormLabel>
                    <FormControl suppressError={isClosing}>
                      <Input
                        {...field}
                        ref={(node) => {
                          field.ref(node)
                          titleInputRef.current = node
                        }}
                        onBlur={() => {
                          if (!isClosingRef.current) field.onBlur()
                        }}
                        placeholder="e.g. Audit API rate-limit headers"
                        className="h-9"
                      />
                    </FormControl>
                    <FormMessage suppress={isClosing} className="text-[11px]" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <FormLabel suppressError={isClosing} className="text-xs font-medium text-muted-foreground">
                        Description
                      </FormLabel>
                      <span
                        className={cn(
                          'font-mono text-[11px] tabular-nums',
                          descriptionValue.trim().length > MAX_DESCRIPTION_LENGTH
                            ? 'font-medium text-destructive-text'
                            : 'text-muted-foreground',
                        )}
                      >
                        {descriptionValue.length}/{MAX_DESCRIPTION_LENGTH}
                      </span>
                    </div>
                    <FormControl suppressError={isClosing}>
                      <Textarea
                        {...field}
                        value={field.value ?? ''}
                        onBlur={() => {
                          if (!isClosingRef.current) field.onBlur()
                        }}
                        rows={3}
                        placeholder="Scope, acceptance criteria, or technical notes..."
                        className="text-sm"
                      />
                    </FormControl>
                    <FormMessage suppress={isClosing} className="text-[11px]" />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem className="space-y-1.5">
                      <FormLabel suppressError={isClosing} className="text-xs font-medium text-muted-foreground">
                        Status
                      </FormLabel>
                      <FormControl>
                        <ControlledSelect
                          value={field.value}
                          onChange={field.onChange}
                          onBlur={field.onBlur}
                          items={STATUS_OPTIONS}
                          placeholder="Select status"
                          groupLabel="Status"
                          triggerRef={field.ref}
                          isClosingRef={isClosingRef}
                        />
                      </FormControl>
                      <m.div
                        key={field.value}
                        initial={{ opacity: 0, y: 2 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.16 }}
                        className="flex min-h-5 items-center"
                      >
                        <StatusBadge status={field.value} />
                      </m.div>
                      <FormMessage suppress={isClosing} className="text-[11px]" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="priority"
                  render={({ field }) => (
                    <FormItem className="space-y-1.5">
                      <FormLabel suppressError={isClosing} className="text-xs font-medium text-muted-foreground">
                        Priority
                      </FormLabel>
                      <FormControl>
                        <ControlledSelect
                          value={field.value}
                          onChange={field.onChange}
                          onBlur={field.onBlur}
                          items={PRIORITY_OPTIONS}
                          placeholder="Select priority"
                          groupLabel="Priority"
                          triggerRef={field.ref}
                          isClosingRef={isClosingRef}
                        />
                      </FormControl>
                      <m.div
                        key={field.value}
                        initial={{ opacity: 0, y: 2 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.16 }}
                        className="flex min-h-5 items-center"
                      >
                        <PriorityBadge priority={field.value} />
                      </m.div>
                      <FormMessage suppress={isClosing} className="text-[11px]" />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="dueDate"
                  render={({ field }) => {
                    const parsedDate = field.value
                      ? parseISO(field.value)
                      : undefined
                    const selectedDate =
                      parsedDate && !Number.isNaN(parsedDate.getTime())
                        ? parsedDate
                        : undefined

                    return (
                      <FormItem className="space-y-1.5">
                        <FormLabel
                          suppressError={isClosing}
                          className="text-xs font-medium text-muted-foreground"
                        >
                          Due date
                        </FormLabel>
                        <Popover
                          open={dueDatePopoverOpen}
                          onOpenChange={(nextOpen) => {
                            setDueDatePopoverOpen(nextOpen)
                            if (!nextOpen && !isClosingRef.current) {
                              field.onBlur()
                            }
                          }}
                        >
                          <FormControl suppressError={isClosing}>
                            <PopoverTrigger
                              ref={field.ref}
                              render={
                                <Button
                                  type="button"
                                  variant="outline"
                                  className={cn(
                                    'h-9 w-full justify-start gap-2 px-2.5 text-left font-mono text-xs tabular-nums',
                                    !selectedDate && 'text-muted-foreground',
                                  )}
                                />
                              }
                            >
                              <CalendarDays className="size-3.5 shrink-0 text-muted-foreground" />
                              {selectedDate
                                ? format(selectedDate, 'yyyy-MM-dd')
                                : 'Pick a date'}
                            </PopoverTrigger>
                          </FormControl>
                          <PopoverContent align="start" className="w-auto p-0">
                            <Calendar
                              mode="single"
                              selected={selectedDate}
                              defaultMonth={selectedDate}
                              onSelect={(date) => {
                                field.onChange(
                                  date ? format(date, 'yyyy-MM-dd') : '',
                                )
                                setDueDatePopoverOpen(false)
                                if (!isClosingRef.current) field.onBlur()
                              }}
                              autoFocus
                            />
                          </PopoverContent>
                        </Popover>
                        {showOverdueNotice && (
                          <FormDescription className="text-[11px] font-medium text-destructive-text">
                            Past due — will be flagged as overdue.
                          </FormDescription>
                        )}
                        <FormMessage
                          suppress={isClosing}
                          className="text-[11px]"
                        />
                      </FormItem>
                    )
                  }}
                />

                <FormField
                  control={form.control}
                  name="assignedUserId"
                  render={({ field }) => {
                    const assigneeName =
                      userNames.get(field.value) ?? 'Unknown user'

                    return (
                      <FormItem className="space-y-1.5">
                        <FormLabel suppressError={isClosing} className="text-xs font-medium text-muted-foreground">
                          Assignee
                        </FormLabel>
                        <FormControl>
                          <AssigneeSelectField
                            value={field.value}
                            onChange={field.onChange}
                            onBlur={field.onBlur}
                            triggerRef={field.ref}
                            isClosingRef={isClosingRef}
                          />
                        </FormControl>
                        {field.value && (
                          <m.div
                            key={field.value}
                            initial={{ opacity: 0, y: 2 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.16 }}
                            className="flex min-h-5 items-center gap-1.5"
                          >
                            <UserAvatar
                              name={assigneeName}
                              className="size-5 text-[10px]"
                            />
                            <span className="truncate text-[11px] text-muted-foreground">
                              {assigneeName}
                            </span>
                          </m.div>
                        )}
                        <FormMessage suppress={isClosing} className="text-[11px]" />
                      </FormItem>
                    )
                  }}
                />
              </div>

              <DialogIntro delay={0.16}>
                <DialogFooter className="mt-2 sm:justify-end">
                  <Button
                    type="button"
                    variant="outline"
                    onPointerDown={(event) => event.preventDefault()}
                    onClick={() => handleDialogOpenChange(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isPending}>
                    {isPending && (
                      <LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" />
                    )}
                    {isEdit ? 'Save changes' : 'Save task'}
                  </Button>
                </DialogFooter>
              </DialogIntro>
              </form>
            </Form>
          </DialogIntro>
        </DialogContent>
      </Dialog>

      <Dialog
        open={discardConfirmOpen}
        onOpenChange={handleDiscardConfirmOpenChange}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogIntro delay={0.03}>
            <DialogHeader className="gap-1.5">
              <DialogTitle className="text-base font-semibold">
                Discard changes?
              </DialogTitle>
              <DialogDescription className="text-xs leading-relaxed text-muted-foreground">
                You have unsaved edits. Closing this form will discard your
                changes.
              </DialogDescription>
            </DialogHeader>
          </DialogIntro>
          <DialogIntro delay={0.09}>
            <DialogFooter className="sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDiscardConfirmOpen(false)}
              >
                Keep editing
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={handleConfirmDiscard}
              >
                Discard
              </Button>
            </DialogFooter>
          </DialogIntro>
        </DialogContent>
      </Dialog>
    </>
  )
}

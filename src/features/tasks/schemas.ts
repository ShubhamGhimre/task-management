import { z } from 'zod'

function isValidIsoDate(value: string): boolean {
  if (!value.trim()) return false
  const timestamp = Date.parse(value)
  return !Number.isNaN(timestamp)
}

export const taskStatusSchema = z.enum(['todo', 'in_progress', 'done'])

export const taskPrioritySchema = z.enum(['low', 'medium', 'high'])

export const taskSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  description: z.string(),
  status: taskStatusSchema,
  priority: taskPrioritySchema,
  dueDate: z.string().refine(isValidIsoDate, 'Invalid ISO date string'),
  assignedUserId: z.string().min(1),
  createdAt: z.string().refine(isValidIsoDate, 'Invalid createdAt timestamp'),
  updatedAt: z.string().refine(isValidIsoDate, 'Invalid updatedAt timestamp'),
})

export const taskFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Title must be at least 3 characters')
    .max(100, 'Title must be at most 100 characters'),
  description: z
    .string()
    .trim()
    .max(500, 'Description must be at most 500 characters')
    .default(''),
  status: taskStatusSchema,
  priority: taskPrioritySchema,
  dueDate: z
    .string()
    .trim()
    .min(1, 'Due date is required')
    .refine(isValidIsoDate, 'Due date must be a valid date'),
  assignedUserId: z.string().trim().min(1, 'Assignee is required'),
})

export const taskFiltersSchema = z.object({
  search: z.string().trim().catch(''),
  status: z.enum(['all', 'todo', 'in_progress', 'done']).catch('all'),
  priority: z.enum(['all', 'low', 'medium', 'high']).catch('all'),
  sortBy: z.enum(['dueDate', 'createdAt']).catch('createdAt'),
  order: z.enum(['asc', 'desc']).catch('desc'),
  page: z.coerce.number().int().min(1).catch(1),
  pageSize: z
    .coerce
    .number()
    .pipe(z.union([z.literal(10), z.literal(20), z.literal(50)]))
    .catch(10),
})

export const paginatedTasksSchema = z.object({
  data: z.array(taskSchema),
  total: z.number().int().min(0),
  page: z.number().int().min(1),
  pageSize: z.number().int().min(1),
  totalPages: z.number().int().min(0),
})

export const userSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  email: z.string().email(),
})

export const taskStatsSchema = z.object({
  total: z.number().int().min(0),
  inProgress: z.number().int().min(0),
  overdue: z.number().int().min(0),
  done: z.number().int().min(0),
})

export type TaskStatus = z.infer<typeof taskStatusSchema>
export type TaskPriority = z.infer<typeof taskPrioritySchema>
export type Task = z.infer<typeof taskSchema>
export type TaskFormValues = z.infer<typeof taskFormSchema>
export type TaskFilters = z.infer<typeof taskFiltersSchema>

export const DEFAULT_FILTERS: TaskFilters = {
  search: '',
  status: 'all',
  priority: 'all',
  sortBy: 'createdAt',
  order: 'desc',
  page: 1,
  pageSize: 10,
}
export type PaginatedTasks = z.infer<typeof paginatedTasksSchema>
export type User = z.infer<typeof userSchema>
export type TaskStats = z.infer<typeof taskStatsSchema>

import type { Task } from './schemas'

export type {
  PaginatedTasks,
  Task,
  TaskFilters,
  TaskFormValues,
  TaskPriority,
  TaskStats,
  TaskStatus,
  User,
} from './schemas'

export type TaskWithAssignee = Task & { assignedUserName: string }

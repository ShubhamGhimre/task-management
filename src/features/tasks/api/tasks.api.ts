import {
  paginatedTasksSchema,
  taskFiltersSchema,
  taskSchema,
  taskStatsSchema,
  type PaginatedTasks,
  type Task,
  type TaskFilters,
  type TaskFormValues,
  type TaskStats,
} from '../schemas'
import { request } from './http'

export interface GetTasksParams extends Partial<TaskFilters> {
  simulateError?: boolean
}

export async function getTasks(
  filters: GetTasksParams = {},
  signal?: AbortSignal,
): Promise<PaginatedTasks> {
  const normalized = taskFiltersSchema.parse(filters)
  const params = new URLSearchParams({
    search: normalized.search,
    status: normalized.status,
    priority: normalized.priority,
    sortBy: normalized.sortBy,
    order: normalized.order,
    page: String(normalized.page),
    pageSize: String(normalized.pageSize),
  })

  if (filters.simulateError) {
    params.set('simulateError', '1')
  }

  return request(`/api/tasks?${params.toString()}`, {
    signal,
    schema: paginatedTasksSchema,
  })
}

export async function getTaskStats(signal?: AbortSignal): Promise<TaskStats> {
  return request('/api/tasks/stats', {
    signal,
    schema: taskStatsSchema,
  })
}

export async function getTask(
  id: string,
  signal?: AbortSignal,
): Promise<Task> {
  return request(`/api/tasks/${encodeURIComponent(id)}`, {
    signal,
    schema: taskSchema,
  })
}

export async function createTask(values: TaskFormValues): Promise<Task> {
  return request('/api/tasks', {
    method: 'POST',
    body: values,
    schema: taskSchema,
  })
}

export async function updateTask(
  id: string,
  values: TaskFormValues,
): Promise<Task> {
  return request(`/api/tasks/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: values,
    schema: taskSchema,
  })
}

export async function deleteTask(id: string): Promise<void> {
  return request(`/api/tasks/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  })
}

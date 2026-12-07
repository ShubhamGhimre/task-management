import { keepPreviousData, queryOptions } from '@tanstack/react-query'
import { taskFiltersSchema } from '../schemas'
import { queryKeys } from './queryKeys'
import {
  getTask,
  getTaskStats,
  getTasks,
  type GetTasksParams,
} from './tasks.api'
import { getUsers } from './users.api'

const FIVE_MINUTES_MS = 5 * 60 * 1000

export function tasksQueryOptions(filters: GetTasksParams = {}) {
  const normalized: GetTasksParams = {
    ...taskFiltersSchema.parse(filters),
    ...(filters.simulateError ? { simulateError: true } : {}),
  }

  return queryOptions({
    queryKey: queryKeys.tasks.list(normalized),
    queryFn: ({ signal }) => getTasks(normalized, signal),
    placeholderData: keepPreviousData,
    throwOnError: true,
    ...(normalized.simulateError ? { retry: false } : {}),
  })
}

export function taskQueryOptions(id: string) {
  return queryOptions({
    queryKey: queryKeys.tasks.detail(id),
    queryFn: ({ signal }) => getTask(id, signal),
    enabled: Boolean(id),
  })
}

export function taskStatsQueryOptions() {
  return queryOptions({
    queryKey: queryKeys.tasks.stats(),
    queryFn: ({ signal }) => getTaskStats(signal),
  })
}

export function usersQueryOptions() {
  return queryOptions({
    queryKey: queryKeys.users.all,
    queryFn: ({ signal }) => getUsers(signal),
    staleTime: FIVE_MINUTES_MS,
  })
}

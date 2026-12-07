import { useQuery } from '@tanstack/react-query'
import { taskStatsQueryOptions, tasksQueryOptions } from '../api/queries'
import type { GetTasksParams } from '../api/tasks.api'

export function useTasks(filters: GetTasksParams = {}) {
  return useQuery(tasksQueryOptions(filters))
}

export function useTaskStats() {
  return useQuery(taskStatsQueryOptions())
}

import { useQuery } from '@tanstack/react-query'
import { taskQueryOptions, tasksQueryOptions } from '../api/queries'
import type { GetTasksParams } from '../api/tasks.api'

export function useTasks(filters: GetTasksParams = {}) {
  return useQuery(tasksQueryOptions(filters))
}

export function useTask(id: string) {
  return useQuery(taskQueryOptions(id))
}

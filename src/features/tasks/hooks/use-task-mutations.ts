import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { ApiError } from '../api/http'
import { queryKeys } from '../api/queryKeys'
import { createTask, deleteTask, updateTask } from '../api/tasks.api'
import type { Task, TaskFormValues } from '../schemas'

export function useCreateTask() {
  const queryClient = useQueryClient()

  return useMutation<Task, ApiError, TaskFormValues>({
    mutationFn: (values) => createTask(values),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.tasks.lists() })
    },
  })
}

export interface UpdateTaskVariables {
  id: string
  values: TaskFormValues
}

export function useUpdateTask() {
  const queryClient = useQueryClient()

  return useMutation<Task, ApiError, UpdateTaskVariables>({
    mutationFn: ({ id, values }) => updateTask(id, values),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.tasks.lists() })
      void queryClient.invalidateQueries({
        queryKey: queryKeys.tasks.detail(variables.id),
      })
    },
  })
}

export function useDeleteTask() {
  const queryClient = useQueryClient()

  return useMutation<void, ApiError, string>({
    mutationFn: (id) => deleteTask(id),
    onSuccess: (_data, id) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.tasks.lists() })
      void queryClient.removeQueries({
        queryKey: queryKeys.tasks.detail(id),
      })
    },
  })
}

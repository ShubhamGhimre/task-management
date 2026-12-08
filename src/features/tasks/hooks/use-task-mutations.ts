import {
  useMutation,
  useQueryClient,
  type QueryClient,
  type QueryKey,
} from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { toast } from 'sonner'
import { Route } from '@/routes'
import { ApiError } from '../api/http'
import { queryKeys } from '../api/queryKeys'
import { createTask, deleteTask, updateTask } from '../api/tasks.api'
import type {
  PaginatedTasks,
  Task,
  TaskFormValues,
  TaskStats,
} from '../schemas'
import { isTaskOverdue } from '../utils'

type QuerySnapshot = Array<[QueryKey, unknown]>

function useMutationAbortController() {
  const controllerRef = useRef<AbortController | null>(null)
  useEffect(() => {
    const controller = new AbortController()
    controllerRef.current = controller
    return () => {
      controller.abort()
      if (controllerRef.current === controller) controllerRef.current = null
    }
  }, [])
  return controllerRef
}

interface OptimisticContext {
  snapshot: QuerySnapshot
  previousPage?: number
}

async function snapshotTaskCaches(
  queryClient: QueryClient,
): Promise<QuerySnapshot> {
  await queryClient.cancelQueries({ queryKey: queryKeys.tasks.all })
  return queryClient.getQueriesData({ queryKey: queryKeys.tasks.all })
}

function rollbackTaskCaches(
  queryClient: QueryClient,
  snapshot: QuerySnapshot | undefined,
): void {
  if (!snapshot) return
  for (const [queryKey, data] of snapshot) {
    queryClient.setQueryData(queryKey, data)
  }
}

function patchTaskLists(
  queryClient: QueryClient,
  updater: (page: PaginatedTasks) => PaginatedTasks,
): void {
  queryClient.setQueriesData<PaginatedTasks>(
    { queryKey: queryKeys.tasks.lists() },
    (existing) => (existing ? updater(existing) : existing),
  )
}

function findCachedTask(
  queryClient: QueryClient,
  taskId: string,
  preferredPage?: number,
): Task | undefined {
  const listQueries = queryClient.getQueriesData<PaginatedTasks>({
    queryKey: queryKeys.tasks.lists(),
  })
  const pages = listQueries.map(([, page]) => page)
  if (preferredPage !== undefined) {
    pages.sort((a, b) => Number(b?.page === preferredPage) - Number(a?.page === preferredPage))
  }
  for (const page of pages) {
    const match = page?.data.find((task) => task.id === taskId)
    if (match) return match
  }
  return undefined
}

function patchTaskStats(
  queryClient: QueryClient,
  previousTask: Task | undefined,
  nextTask: Pick<Task, 'status' | 'dueDate'> | null,
): void {
  if (!previousTask) return

  queryClient.setQueryData<TaskStats>(queryKeys.tasks.stats(), (existing) => {
    if (!existing) return existing

    const wasInProgress = previousTask.status === 'in_progress' ? 1 : 0
    const wasDone = previousTask.status === 'done' ? 1 : 0
    const wasOverdue = isTaskOverdue(previousTask) ? 1 : 0

    if (!nextTask) {
      return {
        total: Math.max(0, existing.total - 1),
        inProgress: Math.max(0, existing.inProgress - wasInProgress),
        overdue: Math.max(0, existing.overdue - wasOverdue),
        done: Math.max(0, existing.done - wasDone),
      }
    }

    const willInProgress = nextTask.status === 'in_progress' ? 1 : 0
    const willDone = nextTask.status === 'done' ? 1 : 0
    const willOverdue = isTaskOverdue(nextTask) ? 1 : 0

    return {
      total: existing.total,
      inProgress: Math.max(0, existing.inProgress - wasInProgress + willInProgress),
      overdue: Math.max(0, existing.overdue - wasOverdue + willOverdue),
      done: Math.max(0, existing.done - wasDone + willDone),
    }
  })
}

function getApiErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message) {
    return error.message
  }
  return fallback
}

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError'
}

function handleNotFoundError(error: unknown): boolean {
  if (error instanceof ApiError && error.status === 404) {
    toast.error('This task no longer exists')
    return true
  }
  return false
}

export function useCreateTask() {
  const queryClient = useQueryClient()
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  const controllerRef = useMutationAbortController()

  return useMutation<Task, ApiError, TaskFormValues>({
    mutationFn: (values) => createTask(values, controllerRef.current?.signal),
    onSuccess: () => {
      if (search.page > 1) {
        void navigate({
          search: (previous) => ({ ...previous, page: 1 }),
          replace: true,
        })
      }
      void queryClient.invalidateQueries({ queryKey: queryKeys.tasks.lists() })
      void queryClient.invalidateQueries({ queryKey: queryKeys.tasks.stats() })
    },
  })
}

export interface UpdateTaskVariables {
  id: string
  values: TaskFormValues
}

export interface UseUpdateTaskOptions {
  /**
   * Show an error toast on non-404 failures. Set to false in forms that display
   * validation/server errors inline.
   */
  toastOnError?: boolean
  toastOnSuccess?: boolean
}

export function useUpdateTask(options: UseUpdateTaskOptions = {}) {
  const { toastOnError = true } = options
  const { toastOnSuccess = false } = options
  const queryClient = useQueryClient()
  const search = Route.useSearch()
  const controllerRef = useMutationAbortController()

  return useMutation<Task, ApiError, UpdateTaskVariables, OptimisticContext>({
    mutationFn: ({ id, values }) =>
      updateTask(id, values, controllerRef.current?.signal),
    onMutate: async ({ id, values }) => {
      const snapshot = await snapshotTaskCaches(queryClient)
      const previousTask = findCachedTask(queryClient, id, search.page)
      const optimisticUpdatedAt = new Date().toISOString()

      patchTaskLists(queryClient, (page) => ({
        ...page,
        data: page.data.map((task) =>
          task.id === id
            ? { ...task, ...values, updatedAt: optimisticUpdatedAt }
            : task,
        ),
      }))

      patchTaskStats(queryClient, previousTask, {
        status: values.status,
        dueDate: values.dueDate,
      })

      return { snapshot }
    },
    onSuccess: () => {
      if (toastOnSuccess) toast.success('Task updated')
    },
    onError: (error, _variables, context) => {
      rollbackTaskCaches(queryClient, context?.snapshot)
      if (isAbortError(error)) return

      if (handleNotFoundError(error)) {
        return
      }

      if (toastOnError) {
        toast.error(getApiErrorMessage(error, 'Failed to update task'))
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.tasks.lists() })
      void queryClient.invalidateQueries({ queryKey: queryKeys.tasks.stats() })
    },
  })
}

export function useDeleteTask() {
  const queryClient = useQueryClient()
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  const controllerRef = useMutationAbortController()

  return useMutation<void, ApiError, string, OptimisticContext>({
    mutationFn: (id) => deleteTask(id, controllerRef.current?.signal),
    onMutate: async (id) => {
      const snapshot = await snapshotTaskCaches(queryClient)
      const previousTask = findCachedTask(queryClient, id, search.page)

      const listQueries = queryClient.getQueriesData<PaginatedTasks>({
        queryKey: queryKeys.tasks.lists(),
      })
      const shouldStepBack =
        search.page > 1 &&
        listQueries.some(
          ([, page]) =>
            Array.isArray(page?.data) &&
            page.data.length === 1 &&
            page.data[0]?.id === id,
        )

      patchTaskLists(queryClient, (page) => {
        const nextTotal = Math.max(0, page.total - 1)
        const nextTotalPages = Math.ceil(nextTotal / page.pageSize)
        return {
          ...page,
          data: page.data.filter((task) => task.id !== id),
          total: nextTotal,
          totalPages: nextTotalPages,
        }
      })

      patchTaskStats(queryClient, previousTask, null)

      if (shouldStepBack) {
        const previousPage = search.page
        void navigate({
          search: (previous) => ({ ...previous, page: previousPage - 1 }),
          replace: true,
        })
        return { snapshot, previousPage }
      }

      return { snapshot }
    },
    onSuccess: () => {
      toast.success('Task deleted')
    },
    onError: (error, _id, context) => {
      rollbackTaskCaches(queryClient, context?.snapshot)
      if (isAbortError(error)) return

      if (context?.previousPage) {
        const restorePage = context.previousPage
        void navigate({
          search: (previous) => ({ ...previous, page: restorePage }),
          replace: true,
        })
      }

      if (handleNotFoundError(error)) {
        return
      }

      toast.error(getApiErrorMessage(error, 'Failed to delete task'))
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.tasks.lists() })
      void queryClient.invalidateQueries({ queryKey: queryKeys.tasks.stats() })
    },
  })
}

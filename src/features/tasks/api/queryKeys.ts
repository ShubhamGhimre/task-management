import type { GetTasksParams } from './tasks.api'

export const queryKeys = {
  tasks: {
    all: ['tasks'] as const,
    lists: () => [...queryKeys.tasks.all, 'list'] as const,
    list: (filters: GetTasksParams) =>
      [...queryKeys.tasks.lists(), filters] as const,
    stats: () => [...queryKeys.tasks.all, 'stats'] as const,
    details: () => [...queryKeys.tasks.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.tasks.details(), id] as const,
  },
  users: {
    all: ['users'] as const,
  },
} as const

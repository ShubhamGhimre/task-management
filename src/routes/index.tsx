import {
  createFileRoute,
  stripSearchParams,
} from '@tanstack/react-router'
import { z } from 'zod'
import { DEFAULT_FILTERS, taskFiltersSchema } from '@/features/tasks/schemas'
import { tasksQueryOptions, usersQueryOptions } from '@/features/tasks/api/queries'
import { RouteError, RoutePending } from '@/components/route-states'
import { DashboardPage } from '@/features/tasks/components/dashboard-page'

const DEFAULT_ROUTE_SEARCH = {
  ...DEFAULT_FILTERS,
  simulateError: undefined,
}

const routeSearchSchema = taskFiltersSchema.extend({
  simulateError: z
    .union([z.literal('1'), z.literal(1)])
    .transform(() => 1 as const)
    .optional()
    .catch(undefined),
})

export const Route = createFileRoute('/')({
  validateSearch: routeSearchSchema,
  search: {
    middlewares: [stripSearchParams(DEFAULT_ROUTE_SEARCH)],
  },
  loaderDeps: ({ search }) => ({
    ...search,
    simulateError: search.simulateError === 1,
  }),
  loader: async ({ context, deps }) => {
    const taskOptions = tasksQueryOptions(deps)
    const isFirstLoad =
      !deps.simulateError &&
      context.queryClient.getQueryData(taskOptions.queryKey) === undefined

    if (isFirstLoad) {
      await context.queryClient.ensureQueryData(taskOptions)
    } else {
      void context.queryClient.ensureQueryData(taskOptions).catch(() => undefined)
    }
    void context.queryClient
      .ensureQueryData(usersQueryOptions())
      .catch(() => undefined)
  },
  component: DashboardPage,
  pendingComponent: RoutePending,
  errorComponent: RouteError,
  pendingMs: 200,
  pendingMinMs: 250,
})

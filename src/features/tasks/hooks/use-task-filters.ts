import { startTransition, useCallback, useMemo } from 'react'
import { Route } from '@/routes'
import { DEFAULT_FILTERS, type TaskFilters } from '../schemas'

type FilterKey = keyof TaskFilters

export function useTaskFilters() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  const simulateError = search.simulateError === 1
  const filters = useMemo<TaskFilters>(
    () => ({
      search: search.search,
      status: search.status,
      priority: search.priority,
      sortBy: search.sortBy,
      order: search.order,
      page: search.page,
      pageSize: search.pageSize,
    }),
    [
      search.search,
      search.status,
      search.priority,
      search.sortBy,
      search.order,
      search.page,
      search.pageSize,
    ],
  )

  const setFilter = useCallback(
    <K extends FilterKey>(key: K, value: TaskFilters[K]) => {
      startTransition(() => {
        void navigate({
          search: (previous) => ({
            ...previous,
            [key]: value,
            ...(key === 'page' ? {} : { page: 1 }),
          }),
          replace: true,
        })
      })
    },
    [navigate],
  )

  const setPage = useCallback(
    (page: number) => setFilter('page', page),
    [setFilter],
  )

  const setSort = useCallback(
    (sortBy: TaskFilters['sortBy'], order: TaskFilters['order']) => {
      startTransition(() => {
        void navigate({
          search: (previous) => ({ ...previous, sortBy, order, page: 1 }),
          replace: true,
        })
      })
    },
    [navigate],
  )

  const clearFilters = useCallback(() => {
    startTransition(() => {
      void navigate({
        search: (previous) => ({ ...previous, ...DEFAULT_FILTERS }),
        replace: true,
      })
    })
  }, [navigate])

  const hasActiveFilters =
    filters.search !== DEFAULT_FILTERS.search ||
    filters.status !== DEFAULT_FILTERS.status ||
    filters.priority !== DEFAULT_FILTERS.priority ||
    filters.sortBy !== DEFAULT_FILTERS.sortBy ||
    filters.order !== DEFAULT_FILTERS.order ||
    filters.page !== DEFAULT_FILTERS.page ||
    filters.pageSize !== DEFAULT_FILTERS.pageSize

  return {
    filters,
    simulateError,
    setFilter,
    setSort,
    setPage,
    clearFilters,
    hasActiveFilters,
  }
}

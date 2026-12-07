import { useCallback, useEffect, useMemo } from 'react'
import { Route } from '@/routes'
import type { TaskFilters } from '../schemas'

const DEFAULT_FILTERS: TaskFilters = {
  search: '',
  status: 'all',
  priority: 'all',
  sortBy: 'createdAt',
  order: 'desc',
  page: 1,
  pageSize: 10,
}

type FilterKey = keyof TaskFilters

export function useTaskFilters() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  const simulateError = import.meta.env.DEV && search.simulateError === 1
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
      void navigate({
        search: (previous) => ({
          ...previous,
          [key]: value,
          ...(key === 'page' ? {} : { page: 1 }),
        }),
        replace: true,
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
      void navigate({
        search: (previous) => ({ ...previous, sortBy, order, page: 1 }),
        replace: true,
      })
    },
    [navigate],
  )

  const clearFilters = useCallback(() => {
    void navigate({ search: DEFAULT_FILTERS, replace: true })
  }, [navigate])

  useEffect(() => {
    if (import.meta.env.DEV || !window.location.search.includes('simulateError')) {
      return
    }
    void navigate({ search: filters, replace: true })
  }, [filters, navigate])

  const hasActiveFilters =
    filters.search !== DEFAULT_FILTERS.search ||
    filters.status !== DEFAULT_FILTERS.status ||
    filters.priority !== DEFAULT_FILTERS.priority ||
    filters.sortBy !== DEFAULT_FILTERS.sortBy ||
    filters.order !== DEFAULT_FILTERS.order ||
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

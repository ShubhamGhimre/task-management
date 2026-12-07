import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { TaskFilters } from '../schemas'

export type TaskPageSize = TaskFilters['pageSize']

const PAGE_SIZE_ITEMS: Record<string, string> = {
  '10': '10 / page',
  '20': '20 / page',
  '50': '50 / page',
}

interface TaskPaginationProps {
  currentPage?: number
  totalPages?: number
  pageSize?: number
  totalItems?: number
  onPageChange?: (page: number) => void
  onPageSizeChange?: (pageSize: TaskPageSize) => void
}

export function TaskPagination({
  currentPage = 1,
  totalPages = 3,
  pageSize = 10,
  totalItems = 24,
  onPageChange,
  onPageSizeChange,
}: TaskPaginationProps) {
  const safeTotalItems = Math.max(0, totalItems)
  const safePageSize = Math.max(1, pageSize)
  const safeTotalPages = Math.max(1, totalPages)
  const safeCurrentPage = Math.min(Math.max(1, currentPage), safeTotalPages)
  const startItem =
    safeTotalItems === 0 ? 0 : (safeCurrentPage - 1) * safePageSize + 1
  const endItem = Math.min(safeCurrentPage * safePageSize, safeTotalItems)
  const pages: (number | 'start-ellipsis' | 'end-ellipsis')[] =
    safeTotalPages <= 5
      ? Array.from({ length: safeTotalPages }, (_, index) => index + 1)
      : [
          1,
          ...(safeCurrentPage > 3 ? (['start-ellipsis'] as const) : []),
          ...Array.from(
            {
              length: Math.max(
                0,
                Math.min(safeTotalPages - 1, safeCurrentPage + 1) -
                  Math.max(2, safeCurrentPage - 1) +
                  1,
              ),
            },
            (_, index) => Math.max(2, safeCurrentPage - 1) + index,
          ),
          ...(safeCurrentPage < safeTotalPages - 2
            ? (['end-ellipsis'] as const)
            : []),
          safeTotalPages,
        ]

  const handlePageClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    page: number,
  ) => {
    event.preventDefault()
    if (page < 1 || page > safeTotalPages) return
    onPageChange?.(page)
  }

  return (
    <div className="flex flex-col items-center justify-between gap-3 pt-1 sm:flex-row">
      <div className="flex flex-wrap items-center justify-center gap-3 sm:justify-start">
        <p className="text-xs tabular-nums text-muted-foreground">
          Showing {startItem}–{endItem} of {safeTotalItems} tasks
        </p>

        {onPageSizeChange && (
          <Select
            value={String(safePageSize)}
            items={PAGE_SIZE_ITEMS}
            onValueChange={(value) => {
              if (value === '10' || value === '20' || value === '50') {
                onPageSizeChange(Number(value) as TaskPageSize)
              }
            }}
          >
            <SelectTrigger
              aria-label="Rows per page"
              size="sm"
              className="h-8 w-28 bg-card text-xs data-[size=sm]:h-8"
            >
              <SelectValue placeholder="10 / page" />
            </SelectTrigger>
            <SelectContent align="start">
              {Object.entries(PAGE_SIZE_ITEMS).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      <Pagination className="mx-0 w-auto">
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              href={`#page-${Math.max(1, safeCurrentPage - 1)}`}
              onClick={(event) => handlePageClick(event, safeCurrentPage - 1)}
              aria-disabled={safeCurrentPage <= 1}
              className={
                safeCurrentPage <= 1
                  ? 'pointer-events-none opacity-50'
                  : undefined
              }
            />
          </PaginationItem>

          {pages.map((page) => (
            <PaginationItem key={page}>
              {typeof page === 'number' ? (
                <PaginationLink
                  href={`#page-${page}`}
                  isActive={page === safeCurrentPage}
                  onClick={(event) => handlePageClick(event, page)}
                  className="tabular-nums"
                >
                  {page}
                </PaginationLink>
              ) : (
                <PaginationEllipsis />
              )}
            </PaginationItem>
          ))}

          <PaginationItem>
            <PaginationNext
              href={`#page-${Math.min(safeTotalPages, safeCurrentPage + 1)}`}
              onClick={(event) => handlePageClick(event, safeCurrentPage + 1)}
              aria-disabled={safeCurrentPage >= safeTotalPages}
              className={
                safeCurrentPage >= safeTotalPages
                  ? 'pointer-events-none opacity-50'
                  : undefined
              }
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  )
}

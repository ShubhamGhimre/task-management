import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'

interface TaskPaginationProps {
  currentPage?: number
  totalPages?: number
  pageSize?: number
  totalItems?: number
  onPageChange?: (page: number) => void
}

export function TaskPagination({
  currentPage = 1,
  totalPages = 3,
  pageSize = 9,
  totalItems = 24,
  onPageChange,
}: TaskPaginationProps) {
  const safeTotalItems = Math.max(0, totalItems)
  const safePageSize = Math.max(1, pageSize)
  const safeTotalPages = Math.max(1, totalPages)
  const safeCurrentPage = Math.min(Math.max(1, currentPage), safeTotalPages)
  const startItem =
    safeTotalItems === 0 ? 0 : (safeCurrentPage - 1) * safePageSize + 1
  const endItem = Math.min(safeCurrentPage * safePageSize, safeTotalItems)
  const pages = Array.from({ length: safeTotalPages }, (_, index) => index + 1)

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
      <p className="text-xs tabular-nums text-muted-foreground">
        Showing {startItem}–{endItem} of {safeTotalItems} tasks
      </p>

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
              <PaginationLink
                href={`#page-${page}`}
                isActive={page === safeCurrentPage}
                onClick={(event) => handlePageClick(event, page)}
                className="tabular-nums"
              >
                {page}
              </PaginationLink>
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

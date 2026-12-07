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
  const startItem = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1
  const endItem = Math.min(currentPage * pageSize, totalItems)
  const pages = Array.from({ length: totalPages }, (_, index) => index + 1)

  const handlePageClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    page: number,
  ) => {
    event.preventDefault()
    if (page < 1 || page > totalPages) return
    onPageChange?.(page)
  }

  return (
    <div className="flex flex-col items-center justify-between gap-3 pt-1 sm:flex-row">
      <p className="text-xs tabular-nums text-muted-foreground">
        Showing {startItem}–{endItem} of {totalItems} tasks
      </p>

      <Pagination className="mx-0 w-auto">
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              href={`#page-${Math.max(1, currentPage - 1)}`}
              onClick={(event) => handlePageClick(event, currentPage - 1)}
              aria-disabled={currentPage <= 1}
              className={
                currentPage <= 1 ? 'pointer-events-none opacity-50' : undefined
              }
            />
          </PaginationItem>

          {pages.map((page) => (
            <PaginationItem key={page}>
              <PaginationLink
                href={`#page-${page}`}
                isActive={page === currentPage}
                onClick={(event) => handlePageClick(event, page)}
                className="tabular-nums"
              >
                {page}
              </PaginationLink>
            </PaginationItem>
          ))}

          <PaginationItem>
            <PaginationNext
              href={`#page-${Math.min(totalPages, currentPage + 1)}`}
              onClick={(event) => handlePageClick(event, currentPage + 1)}
              aria-disabled={currentPage >= totalPages}
              className={
                currentPage >= totalPages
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

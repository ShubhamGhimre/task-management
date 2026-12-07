import { Loader2 } from 'lucide-react'
import { cn } from 'cn'

export function Spinner({ className }: { className?: string }) {
  return (
    <div
      role="status"
      className={cn('flex items-center justify-center', className)}
    >
      <Loader2
        aria-hidden="true"
        className="size-5 animate-spin text-muted-foreground"
      />
      <span className="sr-only">Loading</span>
    </div>
  )
}
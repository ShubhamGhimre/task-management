import { AlertTriangle, X } from 'lucide-react'
import { useState } from 'react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'

export function MockApiBanner() {
  const [dismissed, setDismissed] = useState(false)

  if (dismissed) return null

  return (
    <div role="alert" className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6">
      <Alert className="mx-auto flex max-w-3xl items-start gap-3 border-destructive/40 bg-background shadow-md">
        <AlertTriangle
          aria-hidden="true"
          className="mt-0.5 size-4 shrink-0 text-destructive-text"
        />
        <div className="min-w-0 flex-1">
          <AlertTitle className="text-sm font-medium">
            Mock API unavailable
          </AlertTitle>
          <AlertDescription className="text-xs leading-relaxed">
            The mock backend could not start, so task data will not load. This
            can happen when a browser blocks service workers. Reload in a
            browser that allows them.
          </AlertDescription>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss mock API warning"
          className="shrink-0"
        >
          <X className="size-4" />
        </Button>
      </Alert>
    </div>
  )
}

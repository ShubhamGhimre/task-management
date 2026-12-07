import { lazy, Suspense } from 'react'
import { Outlet } from '@tanstack/react-router'
import { MotionConfig } from 'framer-motion'
import { Toaster } from '@/components/ui/sonner'

const DevTools = import.meta.env.DEV
  ? lazy(() =>
      import('@/components/dev-tools').then((module) => ({
        default: module.DevTools,
      })),
    )
  : null

export function RootLayout() {
  return (
    <MotionConfig reducedMotion="user">
      <Outlet />
      <Toaster position="bottom-right" richColors closeButton />
      {DevTools ? (
        <Suspense fallback={null}>
          <DevTools />
        </Suspense>
      ) : null}
    </MotionConfig>
  )
}

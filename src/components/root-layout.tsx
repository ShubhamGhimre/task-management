import { Outlet } from '@tanstack/react-router'
import { MotionConfig } from 'framer-motion'
import { Toaster } from '@/components/ui/sonner'

export function RootLayout() {
  return (
    <MotionConfig reducedMotion="user">
      <Outlet />
      <Toaster position="bottom-right" richColors closeButton />
    </MotionConfig>
  )
}

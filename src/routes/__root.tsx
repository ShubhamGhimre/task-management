import { createRootRouteWithContext } from '@tanstack/react-router'
import type { QueryClient } from '@tanstack/react-query'
import { RootLayout } from '@/components/root-layout'
import { RouteError, RoutePending } from '@/components/route-states'

interface RouterContext {
  queryClient: QueryClient
}

export const Route = createRootRouteWithContext<RouterContext>()({
  component: RootLayout,
  pendingComponent: RoutePending,
  errorComponent: RouteError,
  pendingMs: 200,
  pendingMinMs: 250,
})

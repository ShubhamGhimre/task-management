import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider, createRouter } from '@tanstack/react-router'
import '@fontsource-variable/geist-mono'
import '@fontsource/jetbrains-mono/400.css'
import '@fontsource/jetbrains-mono/500.css'
import '@fontsource/jetbrains-mono/600.css'
import { ThemeProvider } from '@/components/theme-provider'
import { queryClient } from '@/lib/queryClient'
import { worker } from '@/mocks/browser'
import { RoutePending } from '@/components/route-states'
import { routeTree } from './routeTree.gen'
import './index.css'

const root = createRoot(document.getElementById('root')!)

const router = createRouter({
  routeTree,
  context: { queryClient },
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

root.render(
  <StrictMode>
    <RoutePending />
  </StrictMode>,
)

async function startApp() {
  try {
    await worker.start({ onUnhandledFrame: 'bypass' })
  } catch (error) {
    console.error('Mock Service Worker failed to start.', error)
  }

  root.render(
    <StrictMode>
      <ThemeProvider>
        <QueryClientProvider client={queryClient}>
          <RouterProvider router={router} />
        </QueryClientProvider>
      </ThemeProvider>
    </StrictMode>,
  )
}

void startApp()

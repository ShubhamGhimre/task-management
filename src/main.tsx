import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider, createRouter } from '@tanstack/react-router'
import '@fontsource-variable/geist-mono'
import '@fontsource/jetbrains-mono/400.css'
import '@fontsource/jetbrains-mono/500.css'
import '@fontsource/jetbrains-mono/600.css'
import { MockApiBanner } from '@/components/mock-api-banner'
import { ThemeProvider } from '@/components/theme-provider'
import { queryClient } from '@/lib/queryClient'
import { worker } from '@/mocks/browser'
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

async function startWorker(): Promise<boolean> {
  let timeoutId: number | undefined
  const timeout = new Promise<never>((_, reject) => {
    timeoutId = window.setTimeout(
      () => reject(new Error('Mock worker start timed out')),
      8000,
    )
  })

  try {
    await Promise.race([
      worker.start({
        serviceWorker: {
          url: `${import.meta.env.BASE_URL}mockServiceWorker.js`,
        },
        onUnhandledFrame: 'bypass',
      }),
      timeout,
    ])
    return true
  } catch {
    return false
  } finally {
    if (timeoutId !== undefined) window.clearTimeout(timeoutId)
  }
}

async function startApp() {
  const mockApiAvailable = await startWorker()

  root.render(
    <StrictMode>
      {mockApiAvailable ? null : <MockApiBanner />}
      <ThemeProvider>
        <QueryClientProvider client={queryClient}>
          <RouterProvider router={router} />
        </QueryClientProvider>
      </ThemeProvider>
    </StrictMode>,
  )
}

void startApp()

import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider, createRouter } from '@tanstack/react-router'
import { MockApiBanner } from '@/components/mock-api-banner'
import { ThemeProvider } from '@/components/theme-provider'
import { ensureMockApiStarted } from '@/lib/mock-api-runtime'
import { queryClient } from '@/lib/queryClient'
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

export function App() {
  const [mockApiAvailable, setMockApiAvailable] = useState<boolean | null>(null)

  useEffect(() => {
    void ensureMockApiStarted().then(setMockApiAvailable)
  }, [])

  return (
    <>
      {mockApiAvailable === false && <MockApiBanner />}
      <ThemeProvider>
        <QueryClientProvider client={queryClient}>
          <RouterProvider router={router} />
        </QueryClientProvider>
      </ThemeProvider>
    </>
  )
}

root.render(
  <StrictMode>
    <App />
  </StrictMode>,
)

let mockApiStartup: Promise<boolean> | undefined

async function startMockApi(): Promise<boolean> {
  let timeoutId: number | undefined
  const timeout = new Promise<never>((_, reject) => {
    timeoutId = window.setTimeout(
      () => reject(new Error('Mock worker start timed out')),
      8000,
    )
  })

  try {
    const { worker } = await import('@/mocks/browser')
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

export function ensureMockApiStarted(): Promise<boolean> {
  if (!mockApiStartup) {
    mockApiStartup = startMockApi().then((started) => {
      if (!started) mockApiStartup = undefined
      return started
    })
  }
  return mockApiStartup
}

export function retryMockApi(): Promise<boolean> {
  mockApiStartup = undefined
  return ensureMockApiStarted()
}
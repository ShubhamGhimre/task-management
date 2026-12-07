import { useCallback, useEffect, useRef } from 'react'

interface ThrottleOptions {
  /**
   * When true, schedules one trailing call if invoked during the cooldown window.
   * Defaults to false (pure leading-edge throttle).
   */
  trailing?: boolean
}

/**
 * Returns a leading-edge throttled callback that cleans up any pending timer on unmount.
 */
export function useThrottledCallback<TArgs extends unknown[]>(
  fn: (...args: TArgs) => void,
  delay: number,
  options: ThrottleOptions = {},
): (...args: TArgs) => void {
  const { trailing = false } = options
  const latestFnRef = useRef(fn)
  const lastExecutedAtRef = useRef(0)
  const timeoutIdRef = useRef<number | null>(null)
  const trailingArgsRef = useRef<TArgs | null>(null)

  useEffect(() => {
    latestFnRef.current = fn
  }, [fn])

  const clearPendingTimer = useCallback(() => {
    if (timeoutIdRef.current !== null) {
      window.clearTimeout(timeoutIdRef.current)
      timeoutIdRef.current = null
    }
  }, [])

  useEffect(() => clearPendingTimer, [clearPendingTimer, delay])

  return useCallback(
    (...args: TArgs) => {
      const now = Date.now()
      const elapsed = now - lastExecutedAtRef.current

      if (elapsed >= delay) {
        clearPendingTimer()
        trailingArgsRef.current = null
        lastExecutedAtRef.current = now
        latestFnRef.current(...args)
        return
      }

      if (!trailing) return

      trailingArgsRef.current = args
      if (timeoutIdRef.current === null) {
        timeoutIdRef.current = window.setTimeout(() => {
          timeoutIdRef.current = null
          lastExecutedAtRef.current = Date.now()
          const pendingArgs = trailingArgsRef.current
          trailingArgsRef.current = null
          if (pendingArgs) {
            latestFnRef.current(...pendingArgs)
          }
        }, delay - elapsed)
      }
    },
    [clearPendingTimer, delay, trailing],
  )
}

import { useEffect } from 'react'
import { animate, useMotionValue } from 'framer-motion'

const ANIMATION_DURATION_SECONDS = 0.45

export function useAnimatedNumber(target: number, enabled: boolean) {
  const value = useMotionValue(enabled ? 0 : target)

  useEffect(() => {
    if (!enabled) {
      value.set(target)
      return
    }

    const controls = animate(value, target, {
      duration: ANIMATION_DURATION_SECONDS,
      ease: [0.16, 1, 0.3, 1],
    })
    return () => controls.stop()
  }, [target, enabled, value])

  return value
}

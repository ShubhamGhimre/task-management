import type { ComponentProps } from 'react'
import { m, useReducedMotion } from 'framer-motion'

type DialogIntroProps = ComponentProps<typeof m.div> & { delay?: number }

export function DialogIntro({ delay = 0, children, ...props }: DialogIntroProps) {
  const prefersReducedMotion = useReducedMotion()

  return (
    <m.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: prefersReducedMotion ? 0 : 0.26,
        delay: prefersReducedMotion ? 0 : delay,
        ease: [0.16, 1, 0.3, 1],
      }}
      {...props}
    >
      {children}
    </m.div>
  )
}

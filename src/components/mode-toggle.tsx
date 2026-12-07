import { useRef } from 'react'
import { flushSync } from 'react-dom'
import { Moon, Sun } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useTheme } from '@/components/theme-provider'

const CROSSFADE_MS = 260

type ViewTransitionDocument = Document & {
  startViewTransition?: (callback: () => void) => { finished: Promise<void> }
}

export function ModeToggle() {
  const { theme, setTheme } = useTheme()
  const isDark = theme === 'dark'
  const buttonRef = useRef<HTMLButtonElement>(null)
  const crossfadeTimeoutRef = useRef<number | null>(null)

  const toggleTheme = () => {
    const nextTheme = isDark ? 'light' : 'dark'
    const root = document.documentElement
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    const applyTheme = () => flushSync(() => setTheme(nextTheme))

    if (prefersReducedMotion) {
      applyTheme()
      return
    }

    const rect = buttonRef.current?.getBoundingClientRect()
    const originX = rect ? rect.left + rect.width / 2 : window.innerWidth / 2
    const originY = rect ? rect.top + rect.height / 2 : 0
    root.style.setProperty('--theme-reveal-x', `${originX}px`)
    root.style.setProperty('--theme-reveal-y', `${originY}px`)

    const transitionDocument = document as ViewTransitionDocument
    if (typeof transitionDocument.startViewTransition === 'function') {
      transitionDocument.startViewTransition(applyTheme)
      return
    }

    if (crossfadeTimeoutRef.current !== null) {
      window.clearTimeout(crossfadeTimeoutRef.current)
    }
    root.classList.add('theme-crossfade')
    applyTheme()
    crossfadeTimeoutRef.current = window.setTimeout(() => {
      root.classList.remove('theme-crossfade')
      crossfadeTimeoutRef.current = null
    }, CROSSFADE_MS)
  }

  return (
    <Button
      ref={buttonRef}
      type="button"
      variant="outline"
      size="icon"
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      onClick={toggleTheme}
    >
      {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
      <span className="sr-only">
        Switch to {isDark ? 'light' : 'dark'} mode
      </span>
    </Button>
  )
}

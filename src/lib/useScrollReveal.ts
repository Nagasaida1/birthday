import { useLayoutEffect, type RefObject } from 'react'
import { gsap, prefersReducedMotion } from './motion'

/**
 * Fades and lifts every [data-reveal] element inside `ref` in sequence when the
 * chapter appears. (Chapters are shown one at a time, so this runs on mount.)
 */
export function useScrollReveal(ref: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.from('[data-reveal]', {
        y: 30,
        opacity: 0,
        duration: 1,
        ease: 'power3.out',
        stagger: 0.12,
        delay: 0.25,
      })
    }, ref)
    return () => ctx.revert()
  }, [ref])
}

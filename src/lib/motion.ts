import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

// Dev-only handle so animations can be inspected or fast-forwarded from the console.
if (import.meta.env.DEV) (window as unknown as { __gsap: typeof gsap }).__gsap = gsap

export { gsap, ScrollTrigger }

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Small deterministic PRNG so decorative layouts stay stable between renders. */
export function seeded(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Draws a heart path centred on (0,0) with the given size. */
export function heartPath(ctx: CanvasRenderingContext2D, s: number) {
  ctx.beginPath()
  ctx.moveTo(0, s * 0.45)
  ctx.bezierCurveTo(-s * 0.1, s * 0.3, -s * 0.5, s * 0.1, -s * 0.5, -s * 0.12)
  ctx.bezierCurveTo(-s * 0.5, -s * 0.42, -s * 0.08, -s * 0.48, 0, -s * 0.2)
  ctx.bezierCurveTo(s * 0.08, -s * 0.48, s * 0.5, -s * 0.42, s * 0.5, -s * 0.12)
  ctx.bezierCurveTo(s * 0.5, s * 0.1, s * 0.1, s * 0.3, 0, s * 0.45)
  ctx.closePath()
}

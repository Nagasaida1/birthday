import { useLayoutEffect, useRef } from 'react'
import { Sparkles as SparkleIcon } from 'lucide-react'
import { gsap, prefersReducedMotion } from '../lib/motion'
import { LANDING } from '../content'
import GiftBox from './GiftBox'
import { FloatingHearts, Sparkles, SplitChars } from './Decor'

/** Full-screen opening scene. Plays a gift-opening transition before revealing the celebration. */
export default function Landing({ onOpen }: { onOpen: () => void }) {
  const root = useRef<HTMLDivElement>(null)
  const busy = useRef(false)

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap
        .timeline({ defaults: { ease: 'power3.out' }, delay: 0.15 })
        .from('[data-gift]', { y: 50, scale: 0.7, opacity: 0, duration: 1.2, ease: 'back.out(1.5)' })
        .from('[data-hey] .char', { y: 40, opacity: 0, rotateX: -70, stagger: 0.05, duration: 0.9 }, '-=0.7')
        .from('[data-hey-heart]', { scale: 0, opacity: 0, duration: 0.7, ease: 'back.out(2.5)' }, '-=0.4')
        .from('[data-sub]', { y: 16, opacity: 0, duration: 0.8 }, '-=0.4')
        .from('[data-cta]', { y: 18, opacity: 0, scale: 0.94, duration: 0.8 }, '-=0.45')
    }, root)
    return () => ctx.revert()
  }, [])

  const handleOpen = () => {
    if (busy.current) return
    busy.current = true
    if (prefersReducedMotion()) {
      onOpen()
      return
    }
    const q = gsap.utils.selector(root)
    gsap
      .timeline({ onComplete: onOpen })
      .to(q('[data-cta]'), { scale: 0.96, opacity: 0, duration: 0.35, ease: 'power2.in' })
      .to(
        q('[data-gift-svg]'),
        { keyframes: { rotation: [0, -7, 7, -5, 5, -2, 0] }, transformOrigin: '50% 90%', duration: 0.7, ease: 'none' },
        '<',
      )
      .to(q('[data-lid]'), { y: -110, rotation: -22, opacity: 0, transformOrigin: '50% 100%', duration: 0.75, ease: 'power2.out' })
      .to(q('[data-burst]'), { scale: 45, opacity: 1, duration: 1, ease: 'power2.in' }, '-=0.55')
      .to(q('[data-content]'), { opacity: 0, y: -24, duration: 0.5, ease: 'power2.in' }, '<')
  }

  return (
    <div
      ref={root}
      className="fixed inset-0 z-40 flex items-center justify-center overflow-hidden px-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="landing-title"
    >
      <FloatingHearts count={16} />
      <Sparkles count={14} />

      <div
        data-content
        className="relative z-10 flex w-full max-w-xl flex-col items-center text-center"
        style={{ paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div data-gift className="relative mb-4 sm:mb-6">
          <div
            aria-hidden="true"
            className="glow-pulse absolute left-1/2 top-1/2 h-[120%] w-[120%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.95)_0%,rgba(249,203,214,0.7)_35%,rgba(221,208,245,0)_70%)] blur-xl"
          />
          <div className="animate-bob relative">
            <GiftBox className="h-[min(42vw,210px)] w-[min(42vw,210px)] drop-shadow-[0_20px_30px_rgba(183,110,121,0.25)]" />
          </div>
          <div
            data-burst
            aria-hidden="true"
            className="pointer-events-none absolute left-[calc(50%-2rem)] top-[calc(45%-2rem)] h-16 w-16 rounded-full opacity-0 bg-[radial-gradient(circle,#fff_0%,#fff8f2_55%,#fdeef2_100%)]"
            style={{ transform: 'scale(0)' }}
          />
        </div>

        <h1
          id="landing-title"
          data-hey
          className="font-serif text-[clamp(3.1rem,14vw,6.5rem)] font-medium italic leading-[1.05] tracking-tight text-ink [perspective:600px]"
        >
          <SplitChars text={LANDING.title} />{' '}
          <span data-hey-heart className="heartbeat align-[0.08em] text-[0.62em] not-italic" aria-hidden="true">
            ❤️
          </span>
        </h1>

        <p data-sub className="mt-4 max-w-md text-[clamp(1.05rem,4.2vw,1.35rem)] leading-relaxed text-ink-soft">
          {LANDING.subtitle}
        </p>

        <div data-cta className="mt-9 sm:mt-11">
          <button type="button" onClick={handleOpen} className="btn-primary">
            {LANDING.cta}
            <SparkleIcon className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  )
}

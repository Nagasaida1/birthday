import { useLayoutEffect, useRef, useState } from 'react'
import { RotateCcw, Wind } from 'lucide-react'
import { gsap, prefersReducedMotion } from '../lib/motion'
import { celebrate, fireConfetti } from '../lib/confetti'
import { NAME } from '../content'
import Balloons from './Balloons'
import Cake from './Cake'
import { Sparkles, SplitChars } from './Decor'
import { useChapterDone } from '../lib/story'

/** The big birthday moment: animated heading, confetti, balloons and a cake to blow out. */
export default function Celebration() {
  const root = useRef<HTMLElement>(null)
  const [lit, setLit] = useState(true)
  const [puff, setPuff] = useState(0)
  useChapterDone(!lit)

  useLayoutEffect(() => {
    const reduce = prefersReducedMotion()
    const ctx = gsap.context(() => {
      if (reduce) return
      gsap
        .timeline({ defaults: { ease: 'power3.out' }, delay: 0.1 })
        .from('.balloon', { yPercent: 160, opacity: 0, stagger: 0.12, duration: 1.8, ease: 'power2.out' }, 0)
        .from('[data-eyebrow]', { y: 14, opacity: 0, duration: 0.7 }, 0.1)
        .from('.hb-char', { y: 50, opacity: 0, rotateX: -80, transformOrigin: '50% 100%', stagger: 0.035, duration: 0.9 }, 0.25)
        .from('[data-hb-name]', { y: 30, scale: 0.85, opacity: 0, filter: 'blur(12px)', duration: 1.2 }, '-=0.5')
        .from('[data-hb-emoji]', { scale: 0, rotate: -30, opacity: 0, duration: 0.8, ease: 'back.out(2.2)' }, '-=0.6')
        .from('[data-hb-line]', { y: 16, opacity: 0, duration: 0.8 }, '-=0.5')
        .from('[data-cake]', { y: 50, opacity: 0, scale: 0.9, duration: 1.1 }, '-=0.6')
        .from('[data-cake-cta]', { y: 14, opacity: 0, duration: 0.7 }, '-=0.6')

    }, root)

    const t = window.setTimeout(celebrate, 450)
    return () => {
      ctx.revert()
      window.clearTimeout(t)
    }
  }, [])

  const blowOut = () => {
    if (!lit) return
    setLit(false)
    setPuff((p) => p + 1)
    const rect = root.current?.querySelector('[data-cake]')?.getBoundingClientRect()
    const y = rect ? (rect.top + rect.height * 0.25) / window.innerHeight : 0.5
    window.setTimeout(() => fireConfetti({ x: 0.5, y, count: 150, spread: 120, velocity: 12 }), 250)
  }

  return (
    <section
      ref={root}
      id="celebrate"
      aria-labelledby="hb-title"
      className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-5 pb-28 pt-20 text-center sm:pt-24"
    >
      <Balloons />
      <Sparkles count={10} seed={11} />

      <div className="relative z-10 flex w-full max-w-3xl flex-col items-center">
        <p data-eyebrow className="eyebrow">
          Today is all about you
        </p>

        <h1 id="hb-title" className="mt-4 font-serif font-medium leading-[0.95] text-ink [perspective:800px]">
          <span className="block text-[clamp(2.4rem,min(10vw,8svh),5.25rem)]">
            <SplitChars text="Happy Birthday," charClassName="hb-char" />
          </span>
          <span className="mt-1 inline-flex items-baseline justify-center gap-2 sm:gap-3">
            <span data-hb-name className="text-shimmer inline-block text-[clamp(4rem,min(20vw,14svh),9.5rem)] italic">
              {NAME}!
            </span>
            <span data-hb-emoji className="inline-block text-[clamp(2rem,8vw,4rem)]" role="img" aria-label="birthday cake and heart">
              🎂❤️
            </span>
          </span>
        </h1>

        <p data-hb-line className="mt-5 max-w-md text-[clamp(1rem,3.8vw,1.2rem)] leading-relaxed text-ink-soft">
          Wishing you a year as lovely and bright as you are.
        </p>

        <div data-cake className="mt-5 w-[min(76vw,290px,28svh)] cursor-pointer sm:mt-6" onClick={blowOut} aria-hidden="true">
          <Cake lit={lit} puff={puff} />
        </div>

        <div data-cake-cta className="mt-4 flex min-h-[5.5rem] flex-col items-center gap-3" aria-live="polite">
          {lit ? (
            <>
              <button type="button" onClick={blowOut} className="btn-ghost">
                <Wind className="h-4 w-4" aria-hidden="true" />
                Make a wish &amp; blow
              </button>
              <p className="text-sm text-ink-soft">Close your eyes, make a wish, then tap.</p>
            </>
          ) : (
            <>
              <p className="font-serif text-[clamp(1.35rem,5vw,1.75rem)] italic text-rosegold-deep">
                Your wish is on its way, {NAME} ✨
              </p>
              <button type="button" onClick={() => setLit(true)} className="btn-ghost">
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Light the candles again
              </button>
            </>
          )}
        </div>
      </div>

    </section>
  )
}

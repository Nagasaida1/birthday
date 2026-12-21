import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from 'react'
import { AnimatePresence, m } from 'framer-motion'
import { Cake } from 'lucide-react'
import { INSTAGRAM_ASK as T } from '../content'
import { celebrate, fireConfetti } from '../lib/confetti'
import { spawnHearts } from '../lib/hearts'
import { prefersReducedMotion } from '../lib/motion'
import { useStory } from '../lib/story'
import { FloatingHearts, Sparkles } from './Decor'

type Answer = 'ask' | 'yes' | 'no'

const TEASES = ['Hehe, too slow! 🙈', 'Try again! 😂', 'Catch me if you can! ❤️', 'Nope, not this way! 🙈', 'Almost! 😜']
/** How many times NO escapes a finger before a phone lets her catch it (touch has no keyboard). */
const TOUCH_ESCAPES = 5
/** Distance in px at which an approaching mouse makes NO run. */
const NEAR = 70

const ease = [0.22, 1, 0.36, 1] as const

/** A simple camera glyph in Instagram's colours (drawn here, no extra dependency). */
function InstaGlyph({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="ig-grad" cx="30%" cy="107%" r="150%">
          <stop offset="0" stopColor="#fdf497" />
          <stop offset="0.08" stopColor="#fdf497" />
          <stop offset="0.45" stopColor="#fd5949" />
          <stop offset="0.6" stopColor="#d6249f" />
          <stop offset="0.9" stopColor="#285AEB" />
        </radialGradient>
      </defs>
      <rect width="48" height="48" rx="13" fill="url(#ig-grad)" />
      <rect x="10" y="10" width="28" height="28" rx="8.5" fill="none" stroke="#fff" strokeWidth="3.2" />
      <circle cx="24" cy="24" r="6.6" fill="none" stroke="#fff" strokeWidth="3.2" />
      <circle cx="32.6" cy="15.4" r="2" fill="#fff" />
    </svg>
  )
}

const panel = {
  initial: { opacity: 0, y: 28, scale: 0.97, filter: 'blur(8px)' },
  animate: { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' },
  exit: { opacity: 0, y: -20, scale: 0.97, filter: 'blur(8px)' },
}

/**
 * The very last surprise: asks Hari, sweetly, whether she'll accept an Instagram
 * follow request. Yes celebrates. No playfully runs away from the mouse and from
 * taps, but is always reachable by keyboard (Tab + Enter), and on phones lets
 * itself be caught after a few tries; it then gets a kind, respectful reply.
 */
export default function InstagramAsk() {
  const { go } = useStory()
  const [answer, setAnswer] = useState<Answer>('ask')
  const [noOffset, setNoOffset] = useState({ x: 0, y: 0 })
  const [tease, setTease] = useState<{ id: number; text: string } | null>(null)
  const touchEscapes = useRef(0)
  const lastEscape = useRef(0)
  const lastTease = useRef(-1)
  const sectionRef = useRef<HTMLElement>(null)
  const noRef = useRef<HTMLDivElement>(null)
  const yesRef = useRef<HTMLButtonElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const reduced = prefersReducedMotion()

  // Move focus to the new message so screen readers and keyboards follow along.
  useEffect(() => {
    if (answer !== 'ask') heading.current?.focus()
  }, [answer])

  useEffect(() => {
    if (!tease) return
    const t = window.setTimeout(() => setTease(null), 1500)
    return () => window.clearTimeout(t)
  }, [tease])

  /**
   * Send NO to a random spot inside the visible screen that doesn't cover YES or
   * any of the text (everything marked data-avoid). It only moves by transform,
   * so nothing else on the page shifts and nothing scrolls.
   */
  const escape = () => {
    const el = noRef.current
    if (!el) return
    const now = performance.now()
    if (now - lastEscape.current < 180) return
    lastEscape.current = now

    const r = el.getBoundingClientRect()
    // Where the button sits with no offset applied.
    const baseX = r.left - noOffset.x
    const baseY = r.top - noOffset.y
    const vw = window.innerWidth
    const vh = window.innerHeight
    const pad = 12
    const top = 84 // clear of the progress bar and music button
    const bubble = 44 // room above for the little message
    const avoid = Array.from(sectionRef.current?.querySelectorAll('[data-avoid]') ?? []).map((n) =>
      n.getBoundingClientRect(),
    )
    const hits = (x: number, y: number) =>
      avoid.some(
        (a) => x < a.right + pad && x + r.width > a.left - pad && y - bubble < a.bottom + pad && y + r.height > a.top - pad,
      )

    let pick: { x: number; y: number } | null = null
    for (let i = 0; i < 80 && !pick; i++) {
      const x = pad + Math.random() * Math.max(0, vw - r.width - pad * 2)
      const y = top + bubble + Math.random() * Math.max(0, vh - r.height - top - bubble - pad * 2)
      const far = Math.hypot(x - r.left, y - r.top) > Math.min(140, vw / 3)
      if (far && !hits(x, y)) pick = { x, y }
    }
    // Nowhere free (very small screens): just hop back home beside YES.
    const target = pick ?? { x: baseX, y: baseY }
    setNoOffset({ x: target.x - baseX, y: target.y - baseY })

    // A tiny tease now and then, never the same one twice in a row.
    if (Math.random() < 0.6) {
      let i = Math.floor(Math.random() * TEASES.length)
      if (i === lastTease.current) i = (i + 1) % TEASES.length
      lastTease.current = i
      setTease({ id: now, text: TEASES[i] })
    }
  }

  /** Mouse coming close: run before it even arrives. */
  const onSectionPointerMove = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse' || answer !== 'ask') return
    const r = noRef.current?.getBoundingClientRect()
    if (!r) return
    const dx = Math.max(r.left - e.clientX, 0, e.clientX - r.right)
    const dy = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom)
    if (Math.hypot(dx, dy) < NEAR) escape()
  }

  /** A press on NO (mouse or finger): escape before the click can complete. */
  const onNoPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === 'mouse') {
      e.preventDefault()
      escape()
    } else if (touchEscapes.current < TOUCH_ESCAPES) {
      touchEscapes.current += 1
      escape()
    }
  }

  /**
   * Keyboard (Enter / Space gives detail 0) always picks NO, so it's never out
   * of reach. Pointer clicks only count once a phone has let her catch it.
   */
  const onNoClick = (e: MouseEvent<HTMLButtonElement>) => {
    if (e.detail === 0 || touchEscapes.current >= TOUCH_ESCAPES) {
      sayNo()
      return
    }
    e.preventDefault()
  }

  const sayYes = () => {
    const r = yesRef.current?.getBoundingClientRect()
    if (r) {
      const x = r.left + r.width / 2
      const y = r.top + r.height / 2
      spawnHearts(x, y, 18, 2.4)
      fireConfetti({ x: x / window.innerWidth, y: y / window.innerHeight, count: 110, spread: 140, velocity: 12 })
    }
    window.setTimeout(celebrate, 450)
    window.setTimeout(() => setAnswer('yes'), reduced ? 0 : 750)
  }

  const sayNo = () => {
    setTease(null)
    setNoOffset({ x: 0, y: 0 })
    setAnswer('no')
  }

  const backButton = (
    <button type="button" onClick={() => go(0)} className="btn-primary mt-9">
      <Cake className="h-4 w-4" aria-hidden="true" />
      Back to Birthday Surprise 🎂
    </button>
  )

  return (
    <section
      ref={sectionRef}
      onPointerMove={onSectionPointerMove}
      aria-labelledby="ask-title"
      className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-5 pb-16 pt-24 text-center"
    >
      <FloatingHearts count={16} seed={515} />
      <Sparkles count={14} seed={919} />

      <AnimatePresence mode="wait" initial={!reduced}>
        {answer === 'ask' && (
          <m.div
            key="ask"
            {...panel}
            transition={{ duration: reduced ? 0 : 0.7, ease }}
            className="relative mx-auto flex w-full max-w-xl flex-col items-center"
          >
            <h2 id="ask-title" data-avoid className="title-script text-[clamp(2.1rem,8.5vw,3.8rem)] leading-tight">
              {T.title}
            </h2>
            <p data-avoid className="mx-auto mt-4 max-w-md text-[clamp(1rem,3.8vw,1.12rem)] leading-relaxed text-ink-soft">
              {T.intro}
            </p>

            <m.div
              initial={reduced ? false : { opacity: 0, y: 30, rotate: -2 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              transition={{ duration: 0.8, delay: reduced ? 0 : 0.35, ease }}
              className="glass relative mt-8 w-full max-w-md rounded-[2rem] p-6 sm:p-8"
            >
              {/* Instagram-style gradient ring around the glyph, like a story avatar */}
              <div data-avoid className="mx-auto w-fit rounded-[1.35rem] bg-[conic-gradient(from_210deg,#fdf497,#fd5949,#d6249f,#285AEB,#fdf497)] p-[3px] shadow-[0_18px_40px_-16px_rgba(214,36,159,0.55)]">
                <div className="rounded-[1.2rem] bg-white p-1.5">
                  <InstaGlyph className="h-14 w-14 sm:h-16 sm:w-16" />
                </div>
              </div>

              <h3 data-avoid className="mt-5 font-serif text-[clamp(1.45rem,5.5vw,1.9rem)] font-semibold leading-snug text-ink">
                {T.cardTitle}
              </h3>
              <p data-avoid className="mt-2 text-[0.98rem] leading-relaxed text-ink-soft">{T.cardText}</p>
              <p data-avoid className="mt-5 font-serif text-[clamp(1.1rem,4.2vw,1.3rem)] font-medium italic text-rosegold-deep">
                {T.question}
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
                <m.button
                  ref={yesRef}
                  data-avoid
                  type="button"
                  onClick={sayYes}
                  className="btn-primary min-w-[8.5rem] text-base"
                  whileHover={reduced ? undefined : { scale: 1.06 }}
                  whileTap={reduced ? undefined : { scale: 0.94 }}
                >
                  YES ❤️
                </m.button>
                <m.div
                  ref={noRef}
                  className="relative z-30"
                  animate={{ x: noOffset.x, y: noOffset.y }}
                  transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 380, damping: 22, mass: 0.7 }}
                >
                  <AnimatePresence>
                    {tease && (
                      <m.span
                        key={tease.id}
                        role="presentation"
                        initial={{ opacity: 0, y: 6, scale: 0.85 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -6, scale: 0.9 }}
                        transition={{ duration: 0.25 }}
                        className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white/95 px-3 py-1.5 text-sm font-semibold text-rosegold-deep shadow-[0_10px_24px_-12px_rgba(155,84,104,0.6)]"
                      >
                        {tease.text}
                      </m.span>
                    )}
                  </AnimatePresence>
                  <button
                    type="button"
                    onPointerDown={onNoPointerDown}
                    onClick={onNoClick}
                    className="inline-flex min-h-[3.25rem] min-w-[8.5rem] touch-manipulation select-none items-center justify-center rounded-full border border-lavender-300/60 bg-lavender-100/90 px-7 text-base font-semibold text-ink shadow-[0_10px_24px_-14px_rgba(120,90,180,0.6)] transition-colors hover:bg-lavender-200/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosegold-deep"
                  >
                    NO 🙈
                  </button>
                </m.div>
              </div>
            </m.div>
          </m.div>
        )}

        {answer === 'yes' && (
          <m.div
            key="yes"
            {...panel}
            transition={{ duration: reduced ? 0 : 0.8, ease }}
            className="relative mx-auto flex max-w-xl flex-col items-center"
          >
            <m.div
              initial={reduced ? false : { scale: 0, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 220, damping: 12, delay: 0.15 }}
              className="text-6xl sm:text-7xl"
              aria-hidden="true"
            >
              🥹
            </m.div>
            <h2
              id="ask-title"
              ref={heading}
              tabIndex={-1}
              className="title-script mt-4 text-[clamp(2.8rem,11vw,4.6rem)] outline-none"
            >
              {T.yes[0]}
            </h2>
            <p className="mt-2 font-serif text-[clamp(1.45rem,5.5vw,1.9rem)] font-semibold italic text-ink">{T.yes[1]}</p>
            <div className="glass mt-6 w-full max-w-md rounded-[2rem] px-6 py-6 sm:px-8">
              {T.yes.slice(2).map((line, i) => (
                <m.p
                  key={line}
                  initial={reduced ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: reduced ? 0 : 0.5 + i * 0.25, ease }}
                  className={`text-[clamp(1rem,3.9vw,1.12rem)] leading-relaxed ${
                    i === T.yes.length - 3 ? 'mt-3 font-serif text-[1.2rem] italic text-rosegold-deep' : 'text-ink-soft'
                  }`}
                >
                  {line}
                </m.p>
              ))}
            </div>
            {backButton}
          </m.div>
        )}

        {answer === 'no' && (
          <m.div
            key="no"
            {...panel}
            transition={{ duration: reduced ? 0 : 0.7, ease }}
            className="relative mx-auto flex max-w-xl flex-col items-center"
          >
            <div className="text-6xl sm:text-7xl" aria-hidden="true">
              😊
            </div>
            <h2
              id="ask-title"
              ref={heading}
              tabIndex={-1}
              className="title-script mt-4 text-[clamp(2.3rem,9vw,3.8rem)] leading-tight outline-none"
            >
              {T.no[0]}
            </h2>
            <div className="glass mt-6 w-full max-w-md rounded-[2rem] px-6 py-6 sm:px-8">
              {T.no.slice(1).map((line, i) => (
                <p
                  key={line}
                  className={`text-[clamp(1rem,3.9vw,1.12rem)] leading-relaxed ${
                    i === T.no.length - 2 ? 'mt-3 font-serif text-[1.2rem] italic text-rosegold-deep' : 'text-ink-soft'
                  }`}
                >
                  {line}
                </p>
              ))}
            </div>
            {backButton}
          </m.div>
        )}
      </AnimatePresence>

      <p className="sr-only" aria-live="polite">
        {answer === 'yes' ? T.yes.join(' ') : answer === 'no' ? T.no.join(' ') : ''}
      </p>
    </section>
  )
}

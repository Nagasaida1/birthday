import { useRef, useState } from 'react'
import { LazyMotion, domAnimation, m } from 'framer-motion'
import { Gift } from 'lucide-react'
import { fireConfetti } from '../lib/confetti'
import { spawnHearts } from '../lib/hearts'
import { useScrollReveal } from '../lib/useScrollReveal'
import { NAME, SURPRISE_MESSAGE } from '../content'
import { FloatingHearts, HeartIcon } from './Decor'
import { useChapterDone } from '../lib/story'

/** A gift card that flips open in 3D to reveal a hidden note. */
export default function Surprise() {
  const root = useRef<HTMLElement>(null)
  const cardRef = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const [revealedOnce, setRevealedOnce] = useState(false)
  useChapterDone(revealedOnce)
  useScrollReveal(root)

  const toggle = () => {
    const next = !open
    setOpen(next)
    if (next) {
      setRevealedOnce(true)
      const r = cardRef.current?.getBoundingClientRect()
      if (r) {
        const cx = r.left + r.width / 2
        const cy = r.top + r.height / 2
        window.setTimeout(() => spawnHearts(cx, cy, 16, 1.8), 450)
        window.setTimeout(
          () => fireConfetti({ x: cx / window.innerWidth, y: r.top / window.innerHeight, count: 70, spread: 90, velocity: 10 }),
          500,
        )
      }
    }
  }

  return (
    <section
      ref={root}
      id="surprise"
      aria-labelledby="surprise-title"
      className="relative z-10 flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-5 pb-28 pt-24"
    >
      <FloatingHearts count={10} seed={21} />

      <div className="relative mb-10 max-w-xl text-center sm:mb-14">
        <p data-reveal className="eyebrow">
          One more thing
        </p>
        <h2 id="surprise-title" data-reveal className="title-script mt-3 text-[clamp(2.4rem,9vw,4rem)]">
          A Little Something Just For You 💝
        </h2>
        <p data-reveal className="mt-4 text-[clamp(1rem,3.8vw,1.15rem)] text-ink-soft">
          {open ? 'Tap the card again to close it.' : 'Tap the card to open it.'}
        </p>
      </div>

      <div data-reveal className="relative w-full max-w-[22rem] [perspective:1400px] sm:max-w-sm">
        <LazyMotion features={domAnimation} strict>
        <m.button
          ref={cardRef}
          type="button"
          onClick={toggle}
          aria-pressed={open}
          aria-label={open ? 'Close the gift card' : 'Open your gift card'}
          className="relative grid w-full cursor-pointer rounded-[1.75rem] text-left [transform-style:preserve-3d]"
          initial={false}
          animate={{ rotateY: open ? 180 : 0 }}
          whileHover={{ y: -6 }}
          whileTap={{ scale: 0.98 }}
          transition={{ rotateY: { duration: 1.1, ease: [0.22, 1, 0.36, 1] }, y: { duration: 0.4 } }}
        >
          {/* Front */}
          <div className="face shine relative flex min-h-[25rem] flex-col items-center justify-between overflow-hidden rounded-[1.75rem] bg-[linear-gradient(150deg,#fde4ea_0%,#f6bccb_45%,#d8c7f3_100%)] p-8 shadow-[0_40px_80px_-30px_rgba(155,84,104,0.55)] [grid-area:1/1]">
            <div aria-hidden="true" className="absolute inset-y-0 left-1/2 w-9 -translate-x-1/2 bg-[linear-gradient(90deg,#c79a8f,#f6dccd_50%,#b97f78)] opacity-80" />
            <div aria-hidden="true" className="absolute inset-x-0 top-1/2 h-9 -translate-y-1/2 bg-[linear-gradient(180deg,#c79a8f,#f6dccd_50%,#b97f78)] opacity-80" />
            <div aria-hidden="true" className="absolute inset-3 rounded-[1.35rem] border border-white/50" />

            <p className="relative z-10 rounded-full bg-white/70 px-4 py-1.5 font-serif text-2xl italic text-rosegold-deep shadow-sm backdrop-blur">
              For {NAME}
            </p>

            <div className="relative z-10 flex h-24 w-24 items-center justify-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#eab0bd,#b76e79_70%)] shadow-[0_16px_30px_-10px_rgba(155,84,104,0.8)] ring-[6px] ring-white/60">
              <HeartIcon className="heartbeat h-10 w-10 text-white" />
            </div>

            <p className="relative z-10 flex items-center gap-2 rounded-full bg-white/75 px-4 py-2 text-sm font-semibold text-rosegold-deep shadow-sm backdrop-blur">
              <Gift className="h-4 w-4" aria-hidden="true" />
              Tap to open
            </p>
          </div>

          {/* Back */}
          <div className="face relative flex min-h-[25rem] flex-col items-center justify-center rounded-[1.75rem] bg-[linear-gradient(160deg,#fffaf5,#fdf1f4)] p-8 text-center shadow-[0_40px_80px_-30px_rgba(155,84,104,0.45)] [grid-area:1/1] [transform:rotateY(180deg)] sm:p-10">
            <div aria-hidden="true" className="absolute inset-3 rounded-[1.35rem] border border-rosegold/20" />
            <HeartIcon className="mb-5 h-7 w-7 text-blush-400" />
            <p className="relative font-serif text-[clamp(1.4rem,5.4vw,1.7rem)] font-medium italic leading-snug text-ink">
              {SURPRISE_MESSAGE}
            </p>
            <p className="eyebrow relative mt-7">Happy Birthday</p>
          </div>
        </m.button>
        </LazyMotion>
      </div>

      {/* Announce the hidden note to assistive tech once revealed */}
      <p className="sr-only" aria-live="polite">
        {open ? SURPRISE_MESSAGE : revealedOnce ? 'Card closed.' : ''}
      </p>
    </section>
  )
}

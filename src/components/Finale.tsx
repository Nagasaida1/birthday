import { useRef } from 'react'
import { PartyPopper } from 'lucide-react'
import { celebrate } from '../lib/confetti'
import { useScrollReveal } from '../lib/useScrollReveal'
import { NAME } from '../content'
import { FloatingHearts, HeartIcon, Sparkles } from './Decor'
import { useChapterDone } from '../lib/story'

/** The closing chapter: a warm goodbye with one more burst of celebration. */
export default function Finale() {
  useChapterDone(true)
  const root = useRef<HTMLElement>(null)
  useScrollReveal(root)

  return (
    <section
      ref={root}
      aria-labelledby="finale-title"
      className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-5 pb-28 pt-24 text-center"
    >
      <FloatingHearts count={14} seed={77} />
      <Sparkles count={10} seed={33} />

      <div className="relative mx-auto flex max-w-xl flex-col items-center">
        <div
          data-reveal
          className="relative flex h-32 w-32 items-center justify-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#fde4ea,#f3a9ba_60%,#d9738f)] shadow-[0_30px_60px_-20px_rgba(155,84,104,0.6)] ring-8 ring-white/60 sm:h-36 sm:w-36"
        >
          <HeartIcon className="heartbeat h-14 w-14 text-white drop-shadow sm:h-16 sm:w-16" />
        </div>

        <h2 id="finale-title" data-reveal className="title-script mt-8 text-[clamp(2.7rem,10vw,4.5rem)]">
          Lots of love for you 💖
        </h2>
        <p data-reveal className="mt-3 font-serif text-[clamp(1.35rem,5vw,1.75rem)] font-medium italic text-ink">
          Here's to another beautiful year, {NAME}.
        </p>
        <p data-reveal className="mx-auto mt-3 max-w-md text-[clamp(1rem,3.8vw,1.1rem)] leading-relaxed text-ink-soft">
          May it bring you new adventures, quiet joys and countless reasons to smile.
        </p>
        <div data-reveal className="mt-8">
          <button type="button" onClick={celebrate} className="btn-ghost">
            <PartyPopper className="h-4 w-4" aria-hidden="true" />
            One more celebration
          </button>
        </div>
        <p className="mt-10 text-xs uppercase tracking-[0.18em] text-ink-soft/80">Made with care, just for you</p>
      </div>
    </section>
  )
}

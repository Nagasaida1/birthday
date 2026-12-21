import { useEffect, useMemo, useRef, useState } from 'react'
import { FastForward, Mail } from 'lucide-react'
import { prefersReducedMotion } from '../lib/motion'
import { useScrollReveal } from '../lib/useScrollReveal'
import { BIRTHDAY_MESSAGE, NAME } from '../content'
import { HeartIcon } from './Decor'
import { useChapterDone } from '../lib/story'

/** Split into user-perceived characters so emoji never break mid-typing. */
function graphemes(text: string): string[] {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const seg = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
    return Array.from(seg.segment(text), (s) => s.segment)
  }
  return Array.from(text)
}

/** The personal letter: an envelope that opens, then the message types itself out. */
export default function Message() {
  const root = useRef<HTMLElement>(null)
  useScrollReveal(root)

  const paragraphs = useMemo(() => BIRTHDAY_MESSAGE.split('\n').map(graphemes), [])
  const offsets = useMemo(() => {
    let acc = 0
    return paragraphs.map((p) => {
      const start = acc
      acc += p.length
      return start
    })
  }, [paragraphs])
  const total = offsets[offsets.length - 1] + paragraphs[paragraphs.length - 1].length

  const [started, setStarted] = useState(false)
  const [count, setCount] = useState(0)
  const done = count >= total
  useChapterDone(started && done)

  // Envelope → opening → letter. Typing begins once the letter has unfolded.
  const [phase, setPhase] = useState<'sealed' | 'opening' | 'open'>('sealed')
  const openLetter = () => {
    if (phase !== 'sealed') return
    if (prefersReducedMotion()) {
      setPhase('open')
      setStarted(true)
      return
    }
    setPhase('opening')
    window.setTimeout(() => setPhase('open'), 900)
    window.setTimeout(() => setStarted(true), 1700)
  }

  useEffect(() => {
    if (!started || done) return
    if (prefersReducedMotion()) {
      setCount(total)
      return
    }
    // Natural rhythm: pause on punctuation and between lines.
    const pIndex = offsets.findLastIndex((o) => o <= count)
    const local = count - offsets[pIndex]
    const prev = paragraphs[pIndex][local - 1] ?? ''
    let delay = 22
    if (local === 0 && count > 0) delay = 450
    else if (/[.!?]/.test(prev)) delay = 260
    else if (prev === ',') delay = 120
    const t = window.setTimeout(() => setCount((c) => c + 1), delay)
    return () => window.clearTimeout(t)
  }, [started, done, count, total, offsets, paragraphs])

  const current = done ? -1 : offsets.findLastIndex((o) => o <= count)

  return (
    <section
      ref={root}
      id="message"
      aria-labelledby="message-title"
      className="relative z-10 flex min-h-[100svh] flex-col items-center justify-center px-5 pb-28 pt-24"
    >
      <div className="mb-10 text-center sm:mb-12">
        <p data-reveal className="eyebrow">
          A note for you
        </p>
        <h2 id="message-title" data-reveal className="title-script mt-3 text-[clamp(2.5rem,9vw,4rem)]">
          A letter, just for you…
        </h2>
      </div>

      {phase !== 'open' ? (
        <div data-reveal className="flex flex-col items-center">
          <button
            type="button"
            onClick={openLetter}
            aria-label="Open the letter"
            className={`relative aspect-[3/2] w-[min(84vw,360px)] cursor-pointer [perspective:1000px] transition-all duration-700 ${
              phase === 'opening' ? 'translate-y-6 scale-95 opacity-0 delay-300' : 'animate-bob'
            }`}
          >
            {/* back of the envelope */}
            <span className="absolute inset-0 rounded-2xl bg-[linear-gradient(160deg,#fde4ea,#f4b9c8)] shadow-[0_30px_60px_-24px_rgba(155,84,104,0.55)]" />
            {/* paper peeking out */}
            <span
              className={`absolute inset-x-[8%] top-[10%] z-[1] h-[70%] rounded-lg bg-[#fffaf6] shadow-sm transition-transform duration-700 ${
                phase === 'opening' ? '-translate-y-[45%]' : ''
              }`}
            >
              <span className="mx-auto mt-4 block h-1.5 w-1/2 rounded-full bg-blush-200" />
              <span className="mx-auto mt-2.5 block h-1.5 w-2/3 rounded-full bg-blush-100" />
              <span className="mx-auto mt-2.5 block h-1.5 w-3/5 rounded-full bg-blush-100" />
            </span>
            {/* front pocket */}
            <span className="absolute inset-0 z-[2] rounded-2xl bg-[linear-gradient(170deg,#fbd3dc,#f1a9bb)] [clip-path:polygon(0_0,50%_52%,100%_0,100%_100%,0_100%)]" />
            <span className="absolute inset-0 z-[2] rounded-2xl bg-[linear-gradient(200deg,rgba(255,255,255,0.35),transparent_55%)] [clip-path:polygon(0_100%,50%_48%,100%_100%)]" />
            {/* flap */}
            <span
              className={`absolute inset-x-0 top-0 h-[56%] origin-top rounded-t-2xl bg-[linear-gradient(180deg,#f9cbd6,#ec9fb3)] transition-transform duration-700 [clip-path:polygon(0_0,100%_0,50%_100%)] ${
                phase === 'opening' ? '[transform:rotateX(180deg)]' : ''
              }`}
              style={{ zIndex: phase === 'opening' ? 0 : 3 }}
            />
            {/* wax seal */}
            <span
              className={`absolute left-1/2 top-[50%] z-[4] flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#e8a3b2,#b76e79_70%)] shadow-[0_10px_24px_-8px_rgba(155,84,104,0.8)] ring-4 ring-white/60 transition-all duration-500 ${
                phase === 'opening' ? 'scale-50 opacity-0' : ''
              }`}
            >
              <HeartIcon className="heartbeat h-6 w-6 text-white" />
            </span>
            <span className="absolute bottom-[9%] left-1/2 z-[4] -translate-x-1/2 font-script text-xl font-semibold text-rosegold-deep">
              For {NAME}
            </span>
          </button>
          <p className="mt-7 flex items-center gap-2 text-sm font-medium text-ink-soft">
            <Mail className="h-4 w-4" aria-hidden="true" />
            Tap the envelope to open it
          </p>
        </div>
      ) : (
      <div className="glass relative w-full max-w-2xl animate-[letterIn_0.9s_cubic-bezier(.22,1,.36,1)_both] rounded-[2rem] px-6 pb-10 pt-14 sm:px-12 sm:pb-14 sm:pt-16">
        {/* wax seal */}
        <div
          aria-hidden="true"
          className="absolute left-1/2 top-0 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#e8a3b2,#b76e79_70%)] shadow-[0_10px_24px_-8px_rgba(155,84,104,0.7)] ring-4 ring-white/70"
        >
          <HeartIcon className="h-6 w-6 text-white/90" />
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute inset-3 rounded-[1.6rem] border border-rosegold/15 sm:inset-4" />

        {/* Full text for screen readers; the animated copy is decorative. */}
        <p className="sr-only">{BIRTHDAY_MESSAGE}</p>

        <div aria-hidden="true" className="relative space-y-4 font-serif text-ink sm:space-y-5">
          {paragraphs.map((chars, i) => {
            const visible = Math.max(0, Math.min(chars.length, count - offsets[i]))
            const first = i === 0
            const closing = i >= paragraphs.length - 2
            const closingStart = i === paragraphs.length - 2
            return (
              <p
                key={i}
                className={
                  first
                    ? 'text-[clamp(1.9rem,7vw,2.6rem)] font-medium italic text-rosegold-deep'
                    : closing
                      ? `${closingStart ? 'pt-3' : ''} text-[clamp(1.4rem,5vw,1.85rem)] font-medium italic leading-snug text-rosegold-deep`
                      : 'text-[clamp(1.2rem,4.4vw,1.5rem)] font-medium leading-relaxed'
                }
              >
                <span>{chars.slice(0, visible).join('')}</span>
                {i === current && started && <span className="caret" />}
                <span className="opacity-0">{chars.slice(visible).join('')}</span>
              </p>
            )
          })}
        </div>

        <div className="mt-8 flex min-h-11 items-center justify-center">
          {!done ? (
            <button
              type="button"
              onClick={() => {
                setStarted(true)
                setCount(total)
              }}
              className="btn-ghost"
            >
              <FastForward className="h-4 w-4" aria-hidden="true" />
              Show the whole message
            </button>
          ) : (
            <p className="flex items-center gap-3 text-rosegold" aria-hidden="true">
              <span className="h-px w-10 bg-rosegold/40" />
              <HeartIcon className="heartbeat h-5 w-5 text-blush-400" />
              <span className="h-px w-10 bg-rosegold/40" />
            </p>
          )}
        </div>
      </div>
      )}
    </section>
  )
}

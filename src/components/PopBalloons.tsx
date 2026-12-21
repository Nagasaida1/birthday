import { useRef, useState, type CSSProperties } from 'react'
import { RotateCcw } from 'lucide-react'
import { BALLOON_WORDS, NAME } from '../content'
import { fireConfetti } from '../lib/confetti'
import { spawnHearts } from '../lib/hearts'
import { popSound } from '../lib/sfx'
import { useScrollReveal } from '../lib/useScrollReveal'
import { BalloonSvg } from './Balloons'
import { Sparkles } from './Decor'
import { useChapterDone } from '../lib/story'

const COLORS: [string, string][] = [
  ['#fbd3dc', '#e88aa2'],
  ['#efe7fb', '#b9a2e6'],
  ['#fde7dc', '#e3a58f'],
  ['#fbd3dc', '#d9738f'],
  ['#efe7fb', '#a68ad8'],
]

/** Pop each balloon to reveal one word of a hidden message. */
export default function PopBalloons() {
  const root = useRef<HTMLElement>(null)
  const [popped, setPopped] = useState<boolean[]>(() => BALLOON_WORDS.map(() => false))
  useChapterDone(popped.every(Boolean))
  useScrollReveal(root)

  const all = popped.every(Boolean)
  const revealed = BALLOON_WORDS.filter((_, i) => popped[i]).join(' ')

  const pop = (i: number, el: HTMLElement) => {
    if (popped[i]) return
    const r = el.getBoundingClientRect()
    const x = r.left + r.width / 2
    const y = r.top + r.height * 0.3
    popSound()
    fireConfetti({ x: x / window.innerWidth, y: y / window.innerHeight, count: 34, spread: 360, velocity: 6 })
    spawnHearts(x, y, 4, 0.8)
    const nextState = popped.map((p, j) => p || j === i)
    setPopped(nextState)
    if (nextState.every(Boolean)) {
      window.setTimeout(() => fireConfetti({ x: 0.5, y: 0.45, count: 120, spread: 120, velocity: 12 }), 600)
    }
  }

  return (
    <section
      ref={root}
      aria-labelledby="balloons-title"
      className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-5 pb-28 pt-24 text-center"
    >
      <Sparkles count={10} seed={51} />

      <p data-reveal className="eyebrow">
        A little secret for you
      </p>
      <h2 id="balloons-title" data-reveal className="title-script mt-3 text-[clamp(2.6rem,10vw,4.25rem)]">
        Pop the balloons
      </h2>
      <p data-reveal className="mt-2 max-w-sm text-[clamp(1rem,3.8vw,1.15rem)] text-ink-soft">
        and reveal a little message from my heart…
      </p>

      {all ? (
        <p
          className="mt-12 max-w-lg animate-[letterIn_0.9s_cubic-bezier(.22,1,.36,1)_both] font-script text-[clamp(2.6rem,11vw,4.5rem)] font-semibold leading-tight text-rosegold-deep [text-shadow:0_4px_24px_rgba(243,169,186,0.6)]"
        >
          {BALLOON_WORDS.join(' ')}
        </p>
      ) : (
      <div data-reveal className="mt-10 flex max-w-2xl flex-wrap items-end justify-center gap-x-3 gap-y-4 sm:gap-x-6">
        {BALLOON_WORDS.map((word, i) => (
          <div key={i} className="relative flex h-[170px] w-[86px] items-end justify-center sm:h-[200px] sm:w-[104px]">
            {/* the word waiting inside */}
            <span
              className={`absolute inset-x-0 top-[34%] font-script text-[clamp(1.6rem,6vw,2.1rem)] font-semibold text-rosegold-deep ${
                popped[i] ? 'animate-[popIn_0.6s_ease-out_both]' : 'opacity-0'
              }`}
              aria-hidden={!popped[i]}
            >
              {word}
            </span>

            {!popped[i] && (
              <button
                type="button"
                onClick={(e) => pop(i, e.currentTarget)}
                aria-label={`Pop balloon ${i + 1}`}
                className="sway absolute inset-0 cursor-pointer"
                style={{ '--dur': `${5.5 + (i % 3)}s`, '--delay': `${-i * 0.9}s` } as CSSProperties}
              >
                <BalloonSvg color={COLORS[i % COLORS.length]} id={`pop-${i}`} />
              </button>
            )}
            {popped[i] && (
              <span aria-hidden="true" className="pointer-events-none absolute inset-0 animate-[balloonPop_0.3s_ease-out_forwards]">
                <BalloonSvg color={COLORS[i % COLORS.length]} id={`popx-${i}`} />
              </span>
            )}
          </div>
        ))}
      </div>
      )}

      <div className="mt-8 flex min-h-[6rem] flex-col items-center gap-3" aria-live="polite">
        {all ? (
          <>
            <p className="animate-[fadeIn_0.8s_ease-out] font-serif text-[clamp(1.25rem,4.6vw,1.5rem)] italic text-ink">
              Every word of it is true, {NAME} ✨
            </p>
            <button
              type="button"
              onClick={() => setPopped(BALLOON_WORDS.map(() => false))}
              className="btn-ghost animate-[fadeIn_1.2s_ease-out]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Blow them up again
            </button>
          </>
        ) : (
          <p className="text-sm font-medium text-ink-soft">
            {revealed ? <span className="sr-only">Revealed so far: {revealed}. </span> : null}
            Tap each balloon 🎈
          </p>
        )}
      </div>
    </section>
  )
}

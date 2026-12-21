import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { AnimatePresence, LazyMotion, domAnimation, m } from 'framer-motion'
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react'
import { StoryContext } from '../lib/story'
import Celebration from './Celebration'
import PopBalloons from './PopBalloons'
import Message from './Message'
import HeartTree from './HeartTree'
import Surprise from './Surprise'
import Finale from './Finale'
import InstagramAsk from './InstagramAsk'

type Chapter = { key: string; label: string; render: () => ReactNode }

const CHAPTERS: Chapter[] = [
  { key: 'celebrate', label: 'Happy birthday', render: () => <Celebration /> },
  { key: 'balloons', label: 'Pop the balloons', render: () => <PopBalloons /> },
  { key: 'letter', label: 'Your letter', render: () => <Message /> },
  { key: 'tree', label: 'The heart tree', render: () => <HeartTree /> },
  { key: 'gift', label: 'A little gift', render: () => <Surprise /> },
  { key: 'love', label: 'With love', render: () => <Finale /> },
  // The last surprise has its own "Back to Birthday Surprise" button, so it never
  // marks itself done and the bottom Continue bar stays hidden here.
  { key: 'ask', label: 'One last little thing', render: () => <InstagramAsk /> },
]

const variants = {
  enter: (dir: number) => ({ opacity: 0, x: dir * 70, scale: 0.98, filter: 'blur(10px)' }),
  center: { opacity: 1, x: 0, scale: 1, filter: 'blur(0px)' },
  exit: (dir: number) => ({ opacity: 0, x: dir * -70, scale: 0.98, filter: 'blur(10px)' }),
}

/**
 * Presents the experience as a story, one full-screen chapter at a time,
 * with a back arrow, progress dots and a Continue button.
 */
export default function Experience() {
  const [[index, dir], setState] = useState<[number, number]>([0, 1])
  const count = CHAPTERS.length

  const go = useCallback(
    (i: number) =>
      setState(([cur]) => {
        const target = (i + count) % count
        return target === cur ? [cur, 0] : [target, target > cur ? 1 : -1]
      }),
    [count],
  )
  // Chapters she has finished. Continue only appears once the current one is done,
  // so nothing can be skipped before it has been seen.
  const [done, setDone] = useState<Set<number>>(() => new Set())
  const isDone = done.has(index)
  const furthest = Math.max(index, ...Array.from(done, (i) => i + 1))
  const completeAt = useCallback(
    (i: number) => setDone((d) => (d.has(i) ? d : new Set(d).add(i))),
    [],
  )
  const complete = useCallback(() => completeAt(index), [completeAt, index])
  const next = useCallback(() => go(index + 1), [go, index])
  const story = useMemo(() => ({ index, count, go, next, complete }), [index, count, go, next, complete])

  // Keyboard: ← / → move between chapters.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (e.key === 'ArrowRight' && isDone && index + 1 < count) go(index + 1)
      if (e.key === 'ArrowLeft' && index > 0) go(index - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go, index, count, isDone])

  const last = index === count - 1
  const chapter = CHAPTERS[index]

  return (
    <LazyMotion features={domAnimation}>
      <StoryContext.Provider value={story}>
        <main className="relative z-10 animate-[fadeIn_0.9s_ease-out]">
          <AnimatePresence mode="wait" custom={dir} initial={false}>
            <m.div
              key={chapter.key}
              custom={dir}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-0 overflow-x-hidden overflow-y-auto overscroll-contain"
              aria-label={`Chapter ${index + 1} of ${count}: ${chapter.label}`}
              role="region"
            >
              {/* Each chapter gets its own context, fixed to its own index, so a chapter
                  that is still fading out can never mark the next one as finished. */}
              <StoryContext.Provider value={{ ...story, complete: () => completeAt(index) }}>
                {chapter.render()}
              </StoryContext.Provider>
            </m.div>
          </AnimatePresence>
        </main>

        {/* Top bar: back arrow + progress */}
        <nav
          aria-label="Story progress"
          className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center px-4"
          style={{ paddingTop: 'max(1rem, env(safe-area-inset-top))', paddingLeft: 'max(1rem, env(safe-area-inset-left))' }}
        >
          <button
            type="button"
            onClick={() => go(index - 1)}
            disabled={index === 0}
            aria-label="Previous chapter"
            className="glass nav-circle pointer-events-auto"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>

          <ol className="glass pointer-events-auto absolute left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full px-3 py-2.5">
            {CHAPTERS.map((c, i) => (
              <li key={c.key} className="flex">
                <button
                  type="button"
                  onClick={() => go(i)}
                  disabled={i > furthest}
                  aria-label={`Go to ${c.label}`}
                  aria-current={i === index ? 'step' : undefined}
                  className={`h-2 rounded-full transition-all duration-500 ${i === index ? 'w-6 bg-rosegold-deep' : i < index ? 'w-2 bg-blush-400' : 'w-2 bg-rosegold/25 hover:bg-rosegold/45'
                    }`}
                />
              </li>
            ))}
          </ol>
        </nav>

        {/* Continue */}
        <div
          className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-4"
          style={{ paddingBottom: 'max(1.1rem, env(safe-area-inset-bottom))' }}
        >
          <AnimatePresence>
            {isDone && (
              <m.button
                key={`continue-${index}`}
                type="button"
                onClick={() => go(last ? 0 : index + 1)}
                className="btn-primary pointer-events-auto min-w-[11rem]"
                initial={{ opacity: 0, y: 24, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 16, scale: 0.95 }}
                transition={{ duration: 0.5, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                {last ? (
                  <>
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    Start again
                  </>
                ) : (
                  <>
                    Continue
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </m.button>
            )}
          </AnimatePresence>
        </div>
      </StoryContext.Provider>
    </LazyMotion>
  )
}

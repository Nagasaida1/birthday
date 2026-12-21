import { useMemo, type CSSProperties } from 'react'
import { seeded } from '../lib/motion'

const HEART_D =
  'M12 21s-7.6-4.7-10.1-9.4C.3 8.4 2.3 4.4 6.2 4.4c2.3 0 3.8 1.3 4.7 2.6L12 8.6l1.1-1.6c.9-1.3 2.4-2.6 4.7-2.6 3.9 0 5.9 4 4.3 7.2C19.6 16.3 12 21 12 21z'
const HEART_COLORS = ['#f3a9ba', '#e88aa2', '#ddd0f5', '#c5b1ec', '#e8b4a6']

export function HeartIcon({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 24 24" className={className} style={style} aria-hidden="true" fill="currentColor">
      <path d={HEART_D} />
    </svg>
  )
}

/** CSS-animated hearts drifting upward. Purely decorative. */
export function FloatingHearts({ count = 14, seed = 7 }: { count?: number; seed?: number }) {
  const hearts = useMemo(() => {
    const rand = seeded(seed)
    return Array.from({ length: count }, (_, i) => {
      const size = 10 + rand() * 18
      const dur = 10 + rand() * 9
      return {
        id: i,
        size,
        // hide some on very small screens to keep it calm
        mobileHidden: i % 3 === 2,
        style: {
          left: `${rand() * 96}%`,
          width: size,
          height: size,
          color: HEART_COLORS[i % HEART_COLORS.length],
          filter: size < 16 ? 'blur(1px)' : undefined,
          '--dur': `${dur}s`,
          '--delay': `${-rand() * dur}s`,
          '--drift': `${(rand() - 0.5) * 80}px`,
          '--op': (0.35 + rand() * 0.4).toFixed(2),
        } as CSSProperties,
      }
    })
  }, [count, seed])

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {hearts.map((h) => (
        <span key={h.id} className={`float-heart ${h.mobileHidden ? 'hidden sm:block' : ''}`} style={h.style}>
          <HeartIcon className="h-full w-full" />
        </span>
      ))}
    </div>
  )
}

/** Four-point twinkling stars. */
export function Sparkles({ count = 12, seed = 3 }: { count?: number; seed?: number }) {
  const stars = useMemo(() => {
    const rand = seeded(seed)
    return Array.from({ length: count }, (_, i) => {
      const size = 8 + rand() * 12
      const dur = 2.4 + rand() * 2.8
      return {
        id: i,
        style: {
          left: `${4 + rand() * 92}%`,
          top: `${4 + rand() * 88}%`,
          width: size,
          height: size,
          '--dur': `${dur}s`,
          '--delay': `${-rand() * dur}s`,
        } as CSSProperties,
      }
    })
  }, [count, seed])

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {stars.map((s) => (
        <svg key={s.id} viewBox="0 0 24 24" className="sparkle" style={s.style}>
          <path
            d="M12 0c.6 6.4 5.6 11.4 12 12-6.4.6-11.4 5.6-12 12-.6-6.4-5.6-11.4-12-12C6.4 11.4 11.4 6.4 12 0z"
            fill="#fff"
            opacity="0.95"
          />
          <path
            d="M12 4c.4 4 4 7.6 8 8-4 .4-7.6 4-8 8-.4-4-4-7.6-8-8 4-.4 7.6-4 8-8z"
            fill="#f3c7a8"
            opacity="0.7"
          />
        </svg>
      ))}
    </div>
  )
}

/** Splits text into per-character spans (grouped by word so lines never break mid-word). */
export function SplitChars({ text, charClassName = 'char' }: { text: string; charClassName?: string }) {
  const words = text.split(' ')
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, wi) => (
          <span key={wi} className="inline-block whitespace-nowrap">
            {Array.from(word).map((ch, ci) => (
              <span key={ci} className={`${charClassName} inline-block will-change-transform`}>
                {ch}
              </span>
            ))}
            {wi < words.length - 1 && <span className="inline-block">&nbsp;</span>}
          </span>
        ))}
      </span>
    </>
  )
}

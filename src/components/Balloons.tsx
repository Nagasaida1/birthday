import type { CSSProperties } from 'react'

type Balloon = {
  color: [string, string]
  className: string
  size: number
  dur: number
  delay: number
}

// Placed along the edges so they never cover the heading or the cake.
const BALLOONS: Balloon[] = [
  { color: ['#fbd3dc', '#e88aa2'], className: 'left-[2%] top-[14%] max-sm:top-[48%] max-sm:scale-[0.6] max-sm:origin-top-left', size: 64, dur: 7, delay: 0 },
  { color: ['#efe7fb', '#b9a2e6'], className: 'left-[12%] top-[52%] hidden md:block', size: 78, dur: 8.5, delay: -2 },
  { color: ['#fde7dc', '#e3a58f'], className: 'left-[5%] top-[70%] hidden sm:block', size: 54, dur: 6.5, delay: -4 },
  { color: ['#efe7fb', '#b9a2e6'], className: 'right-[3%] top-[10%] max-sm:top-[56%] max-sm:scale-[0.6] max-sm:origin-top-right', size: 58, dur: 7.8, delay: -1 },
  { color: ['#fbd3dc', '#e88aa2'], className: 'right-[11%] top-[46%] hidden md:block', size: 84, dur: 9, delay: -3 },
  { color: ['#fff1c9', '#e8b47e'], className: 'right-[4%] top-[66%] hidden sm:block', size: 56, dur: 7.2, delay: -5 },
]

export function BalloonSvg({ color, id }: { color: [string, string]; id: string }) {
  return (
    <svg viewBox="0 0 60 130" className="h-full w-full overflow-visible" aria-hidden="true">
      <defs>
        <radialGradient id={id} cx="0.35" cy="0.3" r="0.75">
          <stop offset="0" stopColor={color[0]} />
          <stop offset="1" stopColor={color[1]} />
        </radialGradient>
      </defs>
      <path d="M30 78 C 25 92 35 104 29 128" fill="none" stroke="#c9a3ad" strokeWidth="1" />
      <path
        d="M30 2 C 48 2 58 18 58 35 C 58 55 42 70 32 74 L 34 79 L 26 79 L 28 74 C 18 70 2 55 2 35 C 2 18 12 2 30 2 Z"
        fill={`url(#${id})`}
        opacity="0.92"
      />
      <ellipse cx="19" cy="22" rx="5.5" ry="10" fill="#fff" opacity="0.5" transform="rotate(-20 19 22)" />
    </svg>
  )
}

/** Floating balloons. Outer div is animated by GSAP, inner div sways via CSS. */
export default function Balloons() {
  return (
    <div data-balloons aria-hidden="true" className="pointer-events-none absolute inset-0">
      {BALLOONS.map((b, i) => (
        <div key={i} className={`balloon absolute ${b.className}`} style={{ width: b.size, height: b.size * 2.15 }}>
          <div className="sway h-full w-full" style={{ '--dur': `${b.dur}s`, '--delay': `${b.delay}s` } as CSSProperties}>
            <BalloonSvg color={b.color} id={`bl-${i}`} />
          </div>
        </div>
      ))}
    </div>
  )
}

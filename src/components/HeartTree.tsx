import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { RotateCcw, Sparkles as SparkleIcon } from 'lucide-react'
import { gsap, prefersReducedMotion, seeded } from '../lib/motion'
import { NAME, TREE_WISHES } from '../content'
import { fireConfetti } from '../lib/confetti'
import { useChapterDone } from '../lib/story'

/* ---------- Geometry (SVG viewBox 400 x 460, ground at y = 440) ---------- */

const UNIT_HEART =
  'M0 .45C-.1 .3-.5 .1-.5-.12C-.5-.42-.08-.48 0-.2C.08-.48 .5-.42 .5-.12C.5 .1 .1 .3 0 .45Z'

const TRUNK = 'M200 440 C 193 402, 209 362, 200 322 C 193 292, 203 268, 200 236'

// [path, stroke width]
const BRANCHES: [string, number][] = [
  ['M200 330 C 180 302, 158 282, 128 252', 9],
  ['M200 318 C 224 296, 246 276, 272 246', 9],
  ['M200 262 C 196 230, 204 200, 200 150', 8],
  ['M128 252 C 112 236, 104 216, 98 188', 5],
  ['M128 252 C 148 228, 150 204, 160 176', 5],
  ['M272 246 C 292 230, 302 206, 302 180', 5],
  ['M272 246 C 256 222, 250 202, 240 172', 5],
  ['M200 202 C 184 182, 174 152, 168 118', 4.5],
  ['M200 202 C 216 182, 228 152, 234 116', 4.5],
  ['M98 188 C 90 170, 90 152, 97 134', 3],
  ['M302 180 C 310 162, 308 146, 301 130', 3],
  ['M200 150 C 198 128, 202 104, 200 80', 3],
]

const LEAF_COLORS = ['#f3a9ba', '#e88aa2', '#f9cbd6', '#d9738f', '#c5b1ec', '#ddd0f5', '#e8b4a6', '#f6c1cf']

type Leaf = { x: number; y: number; s: number; r: number; c: string; o: number; d: number }

/** Points inside the classic heart curve (x²+y²−1)³ − x²y³ ≤ 0, mapped into the canopy. */
function makeCanopy(count: number): Leaf[] {
  const rand = seeded(1404)
  const leaves: Leaf[] = []
  while (leaves.length < count) {
    const hx = (rand() * 2 - 1) * 1.16
    const hy = rand() * 2.32 - 1.06
    if (Math.pow(hx * hx + hy * hy - 1, 3) - hx * hx * hy * hy * hy > 0) continue
    const x = 200 + hx * 138
    const y = 176 - hy * 118
    leaves.push({
      x,
      y,
      s: 11 + rand() * 11,
      r: (rand() - 0.5) * 60,
      c: LEAF_COLORS[(rand() * LEAF_COLORS.length) | 0],
      o: 0.78 + rand() * 0.22,
      d: Math.hypot(x - 200, y - 250), // bloom outward from the branches
    })
  }
  return leaves.sort((a, b) => a.d - b.d)
}

type Stage = 'seed' | 'growing' | 'grown'

/**
 * A heart that falls, plants itself and grows into a tree whose canopy is made of
 * little hearts. Once grown, tapping the tree shakes loose falling hearts and a wish.
 */
export default function HeartTree() {
  const root = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const petals = useRef<HTMLDivElement>(null)
  const [stage, setStage] = useState<Stage>('seed')
  const [wish, setWish] = useState(-1)
  useChapterDone(stage === 'grown')
  const leaves = useMemo(() => makeCanopy(250), [])

  /** Put every part back in its "not grown yet" state. */
  const resetVisuals = () => {
    const q = gsap.utils.selector(root)
    q('[data-draw]').forEach((el) => {
      const len = (el as unknown as SVGPathElement).getTotalLength()
      gsap.set(el, { strokeDasharray: len, strokeDashoffset: len, opacity: 0 })
    })
    gsap.set(q('[data-leaf]'), { scale: 0, transformOrigin: '50% 50%' })
    gsap.set(q('[data-ground]'), { attr: { x1: 200, x2: 200 } })
    gsap.set(q('[data-seed-move]'), { y: 0, opacity: 1 })
    gsap.set(q('[data-seed-scale]'), { scale: 1, transformOrigin: '50% 50%' })
    gsap.set(q('[data-canopy]'), { rotation: 0 })
  }

  useLayoutEffect(() => {
    const ctx = gsap.context(resetVisuals, root)
    return () => ctx.revert()
  }, [])

  const grow = () => {
    if (stage !== 'seed') return
    setStage('growing')
    const q = gsap.utils.selector(root)

    if (prefersReducedMotion()) {
      gsap.set(q('[data-draw]'), { strokeDashoffset: 0, opacity: 1 })
      gsap.set(q('[data-leaf]'), { scale: 1 })
      gsap.set(q('[data-ground]'), { attr: { x1: 110, x2: 290 } })
      gsap.set(q('[data-seed-move]'), { opacity: 0 })
      setStage('grown')
      return
    }

    gsap
      .timeline({
        onComplete: () => {
          setStage('grown')
          const r = stageRef.current?.getBoundingClientRect()
          if (r)
            fireConfetti({
              x: (r.left + r.width / 2) / window.innerWidth,
              y: (r.top + r.height * 0.35) / window.innerHeight,
              count: 60,
              spread: 120,
              velocity: 9,
            })
        },
      })
      .to(q('[data-seed-scale]'), { scale: 0.32, duration: 0.55, ease: 'back.in(2)' })
      .to(q('[data-seed-move]'), { y: 206, duration: 0.85, ease: 'power2.in' })
      .to(q('[data-seed-move]'), { y: 192, duration: 0.18, ease: 'power1.out' })
      .to(q('[data-seed-move]'), { y: 206, duration: 0.18, ease: 'power1.in' })
      .to(q('[data-ground]'), { attr: { x1: 110, x2: 290 }, duration: 0.7, ease: 'power2.out' })
      .to(q('[data-seed-move]'), { opacity: 0, duration: 0.4 }, '-=0.3')
      .set(q('[data-trunk]'), { opacity: 1 }, '-=0.35')
      .to(q('[data-trunk]'), { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut' }, '<')
      .to(q('[data-branch]'), { opacity: 1, duration: 0.05, stagger: 0.12 }, '-=0.5')
      .to(q('[data-branch]'), { strokeDashoffset: 0, duration: 0.9, stagger: 0.12, ease: 'power2.out' }, '<')
      .to(
        q('[data-leaf]'),
        { scale: 1, duration: 0.55, ease: 'back.out(2.4)', stagger: { each: 0.008 } },
        '-=0.9',
      )
  }

  const regrow = () => {
    setStage('seed')
    setWish(-1)
    resetVisuals()
  }

  /** Drop one falling heart from a random leaf. */
  const dropPetal = (burst = false) => {
    const box = petals.current
    if (!box || prefersReducedMotion()) return
    if (box.childElementCount > 40) return
    const leaf = leaves[(Math.random() * leaves.length) | 0]
    const h = box.clientHeight
    const startY = (leaf.y / 460) * h
    const groundY = (438 / 460) * h
    const el = document.createElement('span')
    const size = 9 + Math.random() * 9
    el.innerHTML = `<svg viewBox="-.5 -.5 1 1" style="width:100%;height:100%;display:block;fill:${leaf.c}"><path d="${UNIT_HEART}"/></svg>`
    Object.assign(el.style, {
      position: 'absolute',
      left: `${(leaf.x / 400) * 100}%`,
      top: `${startY}px`,
      width: `${size}px`,
      height: `${size}px`,
      marginLeft: `${-size / 2}px`,
      pointerEvents: 'none',
    })
    box.appendChild(el)
    const fall = groundY - startY
    const drift = (Math.random() - 0.5) * (burst ? 160 : 90)
    const spin = (Math.random() - 0.5) * 300
    el.animate(
      [
        { transform: 'translate(0,0) rotate(0deg) scale(.6)', opacity: 0 },
        { offset: 0.08, opacity: 1, transform: `translate(${drift * 0.05}px, ${fall * 0.04}px) rotate(${spin * 0.1}deg) scale(1)` },
        { offset: 0.5, transform: `translate(${drift * 0.7}px, ${fall * 0.5}px) rotate(${spin * 0.5}deg) scale(1)` },
        { offset: 0.92, opacity: 1, transform: `translate(${drift}px, ${fall}px) rotate(${spin}deg) scale(1)` },
        { transform: `translate(${drift}px, ${fall}px) rotate(${spin}deg) scale(.9)`, opacity: 0 },
      ],
      { duration: (burst ? 2600 : 4200) + Math.random() * 2400, easing: 'cubic-bezier(.35,.1,.4,1)' },
    ).onfinish = () => el.remove()
  }

  // Gentle, continuous falling hearts while the grown tree is on screen.
  useEffect(() => {
    if (stage !== 'grown' || prefersReducedMotion()) return
    let timer = 0
    const io = new IntersectionObserver(([entry]) => {
      window.clearInterval(timer)
      if (entry.isIntersecting) timer = window.setInterval(() => dropPetal(), 700)
    })
    if (stageRef.current) io.observe(stageRef.current)
    return () => {
      io.disconnect()
      window.clearInterval(timer)
    }
  }, [stage])

  const shake = () => {
    if (stage !== 'grown') return
    setWish((w) => (w + 1) % TREE_WISHES.length)
    for (let i = 0; i < 14; i++) dropPetal(true)
    if (prefersReducedMotion()) return
    gsap.to(root.current!.querySelector('[data-canopy]'), {
      keyframes: { rotation: [0, 2.2, -2, 1.4, -0.8, 0] },
      svgOrigin: '200 330',
      duration: 0.9,
      ease: 'none',
    })
  }

  const grown = stage === 'grown'

  return (
    <section
      ref={root}
      id="tree"
      aria-labelledby="tree-title"
      className="relative z-10 flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-5 pb-28 pt-24"
    >
      <p className="eyebrow mb-6 text-center sm:mb-8">A little seed of love</p>

      <div className="grid w-full max-w-6xl items-center gap-6 lg:grid-cols-2 lg:gap-4">
        {/* Tree column: centred until grown, then glides aside on large screens */}
        <div
          className={`flex flex-col items-center transition-transform duration-[1400ms] ease-[cubic-bezier(.22,1,.36,1)] ${
            grown ? 'lg:translate-x-0' : 'lg:translate-x-1/2'
          }`}
        >
          <div ref={stageRef} className="relative w-[min(90vw,460px)]">
            <svg viewBox="0 0 400 460" className="relative block h-auto w-full overflow-visible" role="img" aria-label={grown ? 'A tree whose leaves are hundreds of little hearts' : 'A glowing heart waiting to be tapped'}>
              <defs>
                <linearGradient id="htBark" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0" stopColor="#5a3542" />
                  <stop offset="0.5" stopColor="#8a5a66" />
                  <stop offset="1" stopColor="#4a2a3a" />
                </linearGradient>
                <radialGradient id="htSeed" cx="0.35" cy="0.3" r="0.8">
                  <stop offset="0" stopColor="#ffd1dc" />
                  <stop offset="0.55" stopColor="#e8728f" />
                  <stop offset="1" stopColor="#b84a68" />
                </radialGradient>
                <radialGradient id="htGlow">
                  <stop offset="0" stopColor="#ffd6e0" stopOpacity="0.9" />
                  <stop offset="1" stopColor="#ffd6e0" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* soft canopy glow */}
              <ellipse cx="200" cy="180" rx="190" ry="160" fill="url(#htGlow)" opacity={grown ? 0.55 : 0} style={{ transition: 'opacity 1.5s ease' }} />

              {/* ground */}
              <ellipse cx="200" cy="444" rx="120" ry="9" fill="#b76e79" opacity="0.12" />
              <line data-ground x1="200" y1="441" x2="200" y2="441" stroke="#8a5a66" strokeWidth="2.5" strokeLinecap="round" />

              <path data-draw data-trunk d={TRUNK} fill="none" stroke="url(#htBark)" strokeWidth="15" strokeLinecap="round" />

              <g data-canopy>
                {BRANCHES.map(([d, w], i) => (
                  <path key={i} data-draw data-branch d={d} fill="none" stroke="url(#htBark)" strokeWidth={w} strokeLinecap="round" />
                ))}
                {leaves.map((l, i) => (
                  <g key={i} transform={`translate(${l.x.toFixed(1)} ${l.y.toFixed(1)}) rotate(${l.r.toFixed(0)}) scale(${l.s.toFixed(1)})`}>
                    <path data-leaf d={UNIT_HEART} fill={l.c} opacity={l.o} />
                  </g>
                ))}
              </g>

              {/* the seed heart */}
              <g data-seed-move>
                <g transform="translate(200 230)">
                  <g data-seed-scale>
                    <circle r="62" fill="url(#htGlow)" className="glow-pulse" />
                    <g className={stage === 'seed' ? 'heartbeat' : ''} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
                      <path d={UNIT_HEART} transform="scale(92)" fill="url(#htSeed)" />
                      <ellipse cx="-17" cy="-20" rx="9" ry="5" fill="#fff" opacity="0.45" transform="rotate(-30 -17 -20)" />
                    </g>
                  </g>
                </g>
              </g>
            </svg>

            {/* falling hearts live here */}
            <div ref={petals} aria-hidden="true" className="pointer-events-none absolute inset-0" />

            {stage === 'seed' && (
              <button
                type="button"
                onClick={grow}
                aria-label="Tap the heart to grow a surprise"
                className="absolute left-1/2 top-[50%] h-[34%] w-[42%] -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full"
              />
            )}
            {grown && (
              <button
                type="button"
                onClick={shake}
                aria-label="Shake the tree for a birthday wish"
                className="absolute left-[10%] top-[4%] h-[62%] w-[80%] cursor-pointer rounded-[45%]"
              />
            )}
          </div>
          {stage === 'seed' && (
            <p className="mt-4 animate-pulse text-center text-sm font-medium text-ink-soft">
              Tap the heart and watch what grows 💗
            </p>
          )}
        </div>

        {/* Text column */}
        <div
          className={`relative text-center transition-all duration-1000 lg:text-left ${
            grown ? 'translate-y-0 opacity-100 delay-500' : 'pointer-events-none translate-y-6 opacity-0 max-lg:hidden'
          }`}
          aria-hidden={!grown}
        >
          <h2 id="tree-title" className="font-serif font-medium leading-[0.95] text-ink">
            <span className="block text-[clamp(2.6rem,9vw,4.75rem)] italic">Happy Birthday,</span>
            <span className="text-shimmer inline-block text-[clamp(3.5rem,14vw,7rem)] italic">{NAME}</span>
          </h2>
          <p className="mx-auto mt-5 max-w-md text-[clamp(1rem,3.8vw,1.15rem)] leading-relaxed text-ink-soft lg:mx-0">
            Just like this little tree, may your happiness keep growing and blooming a little more every single day.
          </p>

          <div className="glass mx-auto mt-7 flex min-h-[5.5rem] max-w-md items-center justify-center rounded-2xl px-6 py-5 lg:mx-0" aria-live="polite">
            {wish < 0 ? (
              <p className="flex items-center gap-2 text-[0.95rem] font-medium text-rosegold-deep">
                <SparkleIcon className="h-4 w-4" aria-hidden="true" />
                Tap the tree to shake loose a wish
              </p>
            ) : (
              <p key={wish} className="animate-[fadeIn_0.7s_ease-out] font-serif text-[clamp(1.3rem,4.8vw,1.6rem)] font-medium italic leading-snug text-ink">
                {TREE_WISHES[wish]}
              </p>
            )}
          </div>

          <button type="button" onClick={regrow} tabIndex={grown ? 0 : -1} className="btn-ghost mt-6">
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Grow it again
          </button>
        </div>
      </div>
    </section>
  )
}

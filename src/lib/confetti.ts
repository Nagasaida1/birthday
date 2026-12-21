import { heartPath, prefersReducedMotion } from './motion'

/**
 * A tiny dependency-free confetti engine on a single shared canvas.
 * The canvas only animates while pieces are alive, then goes idle.
 */

type Piece = {
  x: number
  y: number
  vx: number
  vy: number
  w: number
  h: number
  rot: number
  vr: number
  tilt: number
  vt: number
  color: string
  shape: 0 | 1 | 2 // rect, circle, heart
  age: number
}

const COLORS = ['#f3a9ba', '#f9cbd6', '#c5b1ec', '#ddd0f5', '#e8b4a6', '#b76e79', '#fbe3c4', '#ffffff']
const MAX_PIECES = 520

let canvas: HTMLCanvasElement | null = null
let ctx: CanvasRenderingContext2D | null = null
let pieces: Piece[] = []
let raf = 0
let last = 0

function resize() {
  if (!canvas || !ctx) return
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = Math.round(window.innerWidth * dpr)
  canvas.height = Math.round(window.innerHeight * dpr)
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
}

function ensureCanvas() {
  if (canvas) return
  canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  Object.assign(canvas.style, {
    position: 'fixed',
    inset: '0',
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
    zIndex: '60',
  })
  document.body.appendChild(canvas)
  ctx = canvas.getContext('2d')
  resize()
  window.addEventListener('resize', resize)
}

export type ConfettiOptions = {
  /** origin as a fraction of the viewport (0–1) */
  x?: number
  y?: number
  count?: number
  /** launch direction in degrees, 90 = straight up */
  angle?: number
  spread?: number
  velocity?: number
}

export function fireConfetti(opts: ConfettiOptions = {}) {
  if (typeof window === 'undefined' || prefersReducedMotion()) return
  ensureCanvas()

  const w = window.innerWidth
  const h = window.innerHeight
  // Fewer, slightly slower pieces on small screens.
  const scale = 0.45 + Math.min(1, w / 1280) * 0.55
  const count = Math.round((opts.count ?? 120) * scale)
  const ox = (opts.x ?? 0.5) * w
  const oy = (opts.y ?? 0.5) * h
  const angle = ((opts.angle ?? 90) * Math.PI) / 180
  const spread = ((opts.spread ?? 70) * Math.PI) / 180
  const velocity = (opts.velocity ?? 14) * (0.7 + 0.3 * scale)

  for (let i = 0; i < count && pieces.length < MAX_PIECES; i++) {
    const a = angle + (Math.random() - 0.5) * spread
    const v = velocity * (0.45 + Math.random() * 0.75)
    const r = Math.random()
    pieces.push({
      x: ox,
      y: oy,
      vx: Math.cos(a) * v,
      vy: -Math.sin(a) * v,
      w: 6 + Math.random() * 6,
      h: 4 + Math.random() * 5,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.3,
      tilt: Math.random() * Math.PI * 2,
      vt: 0.05 + Math.random() * 0.12,
      color: COLORS[(Math.random() * COLORS.length) | 0],
      shape: r < 0.16 ? 2 : r < 0.45 ? 1 : 0,
      age: 0,
    })
  }

  if (!raf) {
    last = performance.now()
    raf = requestAnimationFrame(tick)
  }
}

function tick(now: number) {
  if (!ctx) return
  const dt = Math.min(3, (now - last) / 16.667)
  last = now
  const h = window.innerHeight
  ctx.clearRect(0, 0, window.innerWidth, h)

  pieces = pieces.filter((p) => p.y < h + 40 && p.age < 420)

  for (const p of pieces) {
    const drag = Math.pow(0.985, dt)
    p.vx *= drag
    p.vy = p.vy * drag + 0.26 * dt
    p.x += p.vx * dt + Math.sin(p.tilt) * 0.4
    p.y += p.vy * dt
    p.rot += p.vr * dt
    p.tilt += p.vt * dt
    p.age += dt

    const alpha = p.age > 320 ? Math.max(0, 1 - (p.age - 320) / 100) : 1
    ctx.save()
    ctx.globalAlpha = alpha
    ctx.translate(p.x, p.y)
    ctx.rotate(p.rot)
    ctx.scale(1, Math.cos(p.tilt))
    ctx.fillStyle = p.color
    if (p.shape === 0) {
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h)
    } else if (p.shape === 1) {
      ctx.beginPath()
      ctx.arc(0, 0, p.h * 0.6, 0, Math.PI * 2)
      ctx.fill()
    } else {
      heartPath(ctx, p.w * 1.4)
      ctx.fill()
    }
    ctx.restore()
  }

  if (pieces.length) {
    raf = requestAnimationFrame(tick)
  } else {
    raf = 0
    ctx.clearRect(0, 0, window.innerWidth, h)
  }
}

/** A celebratory multi-burst: centre bloom plus two side cannons. */
export function celebrate() {
  fireConfetti({ x: 0.5, y: 0.38, count: 130, spread: 110, velocity: 13 })
  window.setTimeout(() => {
    fireConfetti({ x: 0, y: 0.75, angle: 62, spread: 45, count: 80, velocity: 17 })
    fireConfetti({ x: 1, y: 0.75, angle: 118, spread: 45, count: 80, velocity: 17 })
  }, 350)
}

import { useEffect, useRef } from 'react'
import { heartPath, prefersReducedMotion } from '../lib/motion'

type Particle = {
  x: number
  y: number
  r: number
  vy: number
  phase: number
  sway: number
  tw: number
  depth: number
  color: string
  kind: 'dot' | 'star' | 'heart'
}

const COLORS = ['249,203,214', '221,208,245', '232,180,166', '255,255,255', '243,169,186']

/**
 * Lightweight canvas of drifting glowing dots, sparkles and tiny hearts.
 * Density scales with screen size, pauses when the tab is hidden and
 * shifts gently with the pointer for a subtle parallax.
 */
export default function ParticleCanvas() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const reduce = prefersReducedMotion()
    let w = 0
    let h = 0
    let raf = 0
    let particles: Particle[] = []
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 }

    const make = (initial: boolean): Particle => {
      const k = Math.random()
      return {
        x: Math.random() * w,
        y: initial ? Math.random() * h : h + 20,
        r: 0.6 + Math.random() * 2.1,
        vy: 0.1 + Math.random() * 0.32,
        phase: Math.random() * Math.PI * 2,
        sway: 0.3 + Math.random() * 0.7,
        tw: 0.5 + Math.random() * 1.4,
        depth: 0.2 + Math.random() * 0.8,
        color: COLORS[(Math.random() * COLORS.length) | 0],
        kind: k < 0.1 ? 'heart' : k < 0.26 ? 'star' : 'dot',
      }
    }

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h)
      pointer.x += (pointer.tx - pointer.x) * 0.05
      pointer.y += (pointer.ty - pointer.y) * 0.05

      for (const p of particles) {
        if (!reduce) {
          p.y -= p.vy
          p.x += Math.sin(t * 0.0005 * p.sway + p.phase) * 0.22
          if (p.y < -20) Object.assign(p, make(false))
        }
        const x = p.x + pointer.x * p.depth * 16
        const y = p.y + pointer.y * p.depth * 10
        const a = 0.3 + 0.5 * Math.abs(Math.sin(t * 0.001 * p.tw + p.phase))

        if (p.kind === 'dot') {
          ctx.fillStyle = `rgba(${p.color},${a * 0.18})`
          ctx.beginPath()
          ctx.arc(x, y, p.r * 3.2, 0, Math.PI * 2)
          ctx.fill()
          ctx.fillStyle = `rgba(${p.color},${a})`
          ctx.beginPath()
          ctx.arc(x, y, p.r, 0, Math.PI * 2)
          ctx.fill()
        } else if (p.kind === 'star') {
          const s = p.r * 3.4
          ctx.strokeStyle = `rgba(255,255,255,${a})`
          ctx.lineWidth = 1
          ctx.beginPath()
          ctx.moveTo(x - s, y)
          ctx.lineTo(x + s, y)
          ctx.moveTo(x, y - s)
          ctx.lineTo(x, y + s)
          ctx.stroke()
          ctx.fillStyle = `rgba(255,255,255,${a})`
          ctx.beginPath()
          ctx.arc(x, y, 1.1, 0, Math.PI * 2)
          ctx.fill()
        } else {
          ctx.save()
          ctx.translate(x, y)
          ctx.rotate(Math.sin(t * 0.0008 + p.phase) * 0.3)
          ctx.fillStyle = `rgba(232,138,162,${a * 0.55})`
          heartPath(ctx, p.r * 5 + 4)
          ctx.fill()
          ctx.restore()
        }
      }
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const target = Math.round(Math.min(70, Math.max(22, (w * h) / 20000)))
      particles = Array.from({ length: target }, () => make(true))
      if (reduce) draw(0)
    }

    const loop = (t: number) => {
      draw(t)
      raf = requestAnimationFrame(loop)
    }

    const onVisibility = () => {
      cancelAnimationFrame(raf)
      if (!document.hidden && !reduce) raf = requestAnimationFrame(loop)
    }

    const onPointer = (e: PointerEvent) => {
      pointer.tx = (e.clientX / w - 0.5) * 2
      pointer.ty = (e.clientY / h - 0.5) * 2
    }

    resize()
    if (!reduce) raf = requestAnimationFrame(loop)
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onPointer, { passive: true })
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointer)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] h-full w-full"
    />
  )
}

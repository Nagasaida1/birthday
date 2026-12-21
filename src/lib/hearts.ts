import { prefersReducedMotion } from './motion'

const HEART =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.6-4.7-10.1-9.4C.3 8.4 2.3 4.4 6.2 4.4c2.3 0 3.8 1.3 4.7 2.6L12 8.6l1.1-1.6c.9-1.3 2.4-2.6 4.7-2.6 3.9 0 5.9 4 4.3 7.2C19.6 16.3 12 21 12 21z"/></svg>'
const COLORS = ['#f3a9ba', '#e88aa2', '#c5b1ec', '#e8b4a6', '#d9738f']
const MAX_LIVE = 70
let live = 0

/** Spawns small hearts that float up from a point, using the Web Animations API. */
export function spawnHearts(x: number, y: number, count = 3, spread = 1) {
  if (typeof document === 'undefined' || prefersReducedMotion()) return

  for (let i = 0; i < count && live < MAX_LIVE; i++) {
    const el = document.createElement('span')
    el.className = 'tap-heart'
    el.innerHTML = HEART
    const size = 12 + Math.random() * 14
    Object.assign(el.style, {
      left: `${x}px`,
      top: `${y}px`,
      width: `${size}px`,
      height: `${size}px`,
      color: COLORS[(Math.random() * COLORS.length) | 0],
    })
    document.body.appendChild(el)
    live++

    const dx = (Math.random() - 0.5) * 110 * spread
    const dy = -(60 + Math.random() * 100) * spread
    const rot = (Math.random() - 0.5) * 70
    const anim = el.animate(
      [
        { transform: 'translate(-50%, -50%) scale(0.3)', opacity: 0 },
        {
          offset: 0.2,
          transform: `translate(calc(-50% + ${dx * 0.2}px), calc(-50% + ${dy * 0.2}px)) scale(1) rotate(${rot * 0.3}deg)`,
          opacity: 1,
        },
        {
          transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0.75) rotate(${rot}deg)`,
          opacity: 0,
        },
      ],
      { duration: 1100 + Math.random() * 700, easing: 'cubic-bezier(.2,.7,.3,1)' },
    )
    anim.onfinish = () => {
      el.remove()
      live--
    }
  }
}

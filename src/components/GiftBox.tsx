/** Elegant illustrated gift box. The lid is a separate group so it can pop open. */
export default function GiftBox({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={className} role="img" aria-label="A wrapped gift box" data-gift-svg>
      <defs>
        <linearGradient id="gbBox" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fbd3dc" />
          <stop offset="0.6" stopColor="#f3a9ba" />
          <stop offset="1" stopColor="#e08ba0" />
        </linearGradient>
        <linearGradient id="gbLid" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fde4ea" />
          <stop offset="1" stopColor="#f1a3b6" />
        </linearGradient>
        <linearGradient id="gbRibbon" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#c79a8f" />
          <stop offset="0.45" stopColor="#f3d2c2" />
          <stop offset="1" stopColor="#b97f78" />
        </linearGradient>
        <linearGradient id="gbBow" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f6dccd" />
          <stop offset="1" stopColor="#b97f78" />
        </linearGradient>
      </defs>

      <ellipse cx="100" cy="188" rx="66" ry="7" fill="#b76e79" opacity="0.16" />

      {/* body */}
      <rect x="36" y="96" width="128" height="86" rx="9" fill="url(#gbBox)" />
      <rect x="36" y="96" width="128" height="12" fill="#c97b8c" opacity="0.18" />
      <rect x="44" y="110" width="10" height="62" rx="5" fill="#fff" opacity="0.22" />
      <rect x="90" y="96" width="20" height="86" fill="url(#gbRibbon)" />

      {/* lid (outer group wiggles via CSS, inner group is animated by GSAP) */}
      <g className="lid-wiggle">
        <g data-lid>
          <path
            d="M100 74 C84 46 52 50 64 68 C70 77 89 77 100 74 Z"
            fill="url(#gbBow)"
          />
          <path
            d="M100 74 C116 46 148 50 136 68 C130 77 111 77 100 74 Z"
            fill="url(#gbBow)"
          />
          <path d="M100 74 C92 60 74 58 78 68" fill="none" stroke="#fff" strokeOpacity="0.5" strokeWidth="2" strokeLinecap="round" />
          <rect x="28" y="72" width="144" height="28" rx="8" fill="url(#gbLid)" />
          <rect x="34" y="76" width="60" height="5" rx="2.5" fill="#fff" opacity="0.45" />
          <rect x="90" y="72" width="20" height="28" fill="url(#gbRibbon)" />
          <circle cx="100" cy="72" r="8.5" fill="#d9a597" />
          <circle cx="97.5" cy="69.5" r="3" fill="#fff" opacity="0.5" />
        </g>
      </g>
    </svg>
  )
}

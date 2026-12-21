const CANDLES = [96, 120, 144]

/** Two-tier birthday cake with flickering candles that can be blown out. */
export default function Cake({ lit, puff }: { lit: boolean; puff: number }) {
  return (
    <svg viewBox="0 0 240 220" className="h-auto w-full overflow-visible" role="img" aria-label={lit ? 'A birthday cake with three lit candles' : 'A birthday cake with the candles blown out'}>
      <defs>
        <linearGradient id="ckTier1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f9cbd6" />
          <stop offset="1" stopColor="#eea3b5" />
        </linearGradient>
        <linearGradient id="ckTier2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#efe7fb" />
          <stop offset="1" stopColor="#d6c6f1" />
        </linearGradient>
        <linearGradient id="ckCandle" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" />
          <stop offset="1" stopColor="#f3e3ea" />
        </linearGradient>
        <radialGradient id="ckFlame" cx="0.5" cy="0.7" r="0.6">
          <stop offset="0" stopColor="#fffbe8" />
          <stop offset="0.45" stopColor="#ffd88a" />
          <stop offset="1" stopColor="#f59e6b" />
        </radialGradient>
        <radialGradient id="ckGlow">
          <stop offset="0" stopColor="#ffe6a8" stopOpacity="0.75" />
          <stop offset="1" stopColor="#ffe6a8" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* plate */}
      <ellipse cx="120" cy="201" rx="108" ry="12" fill="#fff" opacity="0.85" />
      <ellipse cx="120" cy="201" rx="108" ry="12" fill="none" stroke="#e8b4a6" strokeWidth="1.5" />

      {/* bottom tier */}
      <rect x="38" y="128" width="164" height="70" rx="12" fill="url(#ckTier1)" />
      <rect x="38" y="128" width="164" height="14" rx="7" fill="#fff" />
      {[50, 66, 84, 104, 128, 150, 170, 188].map((x, i) => (
        <rect key={x} x={x - 4} y="134" width="8" height={12 + ((i * 7) % 12)} rx="4" fill="#fff" />
      ))}
      {Array.from({ length: 13 }, (_, i) => (
        <circle key={i} cx={48 + i * 12} cy="190" r="2.6" fill="#d9a597" />
      ))}
      <rect x="46" y="150" width="8" height="38" rx="4" fill="#fff" opacity="0.25" />

      {/* top tier */}
      <rect x="64" y="88" width="112" height="44" rx="10" fill="url(#ckTier2)" />
      <rect x="64" y="88" width="112" height="12" rx="6" fill="#fff" />
      {[74, 92, 112, 132, 152, 166].map((x, i) => (
        <rect key={x} x={x - 3.5} y="93" width="7" height={9 + ((i * 5) % 9)} rx="3.5" fill="#fff" />
      ))}
      {[84, 120, 156].map((x) => (
        <path
          key={x}
          transform={`translate(${x} 118) scale(0.42)`}
          d="M0 10S-13 2-17.5-6C-20.3-11.6-16.8-18.6-10-18.6c4 0 6.6 2.3 8.2 4.6L0-11.2l1.8-2.8c1.6-2.3 4.2-4.6 8.2-4.6 6.8 0 10.3 7 7.5 12.6C13 2 0 10 0 10z"
          fill="#e88aa2"
        />
      ))}

      {/* candles */}
      {CANDLES.map((x, i) => (
        <g key={x}>
          <rect x={x - 4} y="54" width="8" height="36" rx="3" fill="url(#ckCandle)" />
          {[0, 1, 2].map((s) => (
            <rect key={s} x={x - 4} y={60 + s * 11} width="8" height="3.5" fill={i === 1 ? '#c5b1ec' : '#f3a9ba'} opacity="0.8" />
          ))}
          <line x1={x} y1="54" x2={x} y2="47" stroke="#6b4a52" strokeWidth="1.4" strokeLinecap="round" />

          <g className={`flame ${lit ? '' : 'is-out'}`} style={{ animationDelay: `${-i * 0.37}s` }}>
            <circle cx={x} cy="38" r="16" fill="url(#ckGlow)" />
            <path d={`M${x} 26 C ${x + 6} 34, ${x + 6} 42, ${x} 47 C ${x - 6} 42, ${x - 6} 34, ${x} 26 Z`} fill="url(#ckFlame)" />
            <path d={`M${x} 35 C ${x + 2.2} 39, ${x + 2.2} 43, ${x} 45 C ${x - 2.2} 43, ${x - 2.2} 39, ${x} 35 Z`} fill="#fff" opacity="0.85" />
          </g>

          {!lit && puff > 0 && (
            <g key={`smoke-${puff}`}>
              <circle className="smoke" cx={x} cy="42" r="4" fill="#d8cfd6" style={{ animationDelay: `${i * 0.08}s` }} />
              <circle className="smoke" cx={x + 3} cy="38" r="3" fill="#e4dce2" style={{ animationDelay: `${0.25 + i * 0.08}s` }} />
            </g>
          )}
        </g>
      ))}
    </svg>
  )
}

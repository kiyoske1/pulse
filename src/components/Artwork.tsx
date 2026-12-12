import { hues, type Hue } from '../data/demo'

type Props = { hue: Hue; seed: string; className?: string; motif?: 'waves' | 'skyline' | 'rings' | 'beams' }

const hash = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)

/**
 * Generative "photo" used for events and venues, so the prototype ships without remote images.
 * Each seed gives a stable composition of light, haze and a city motif in the item's hue.
 */
export function Artwork({ hue, seed, className = '', motif }: Props) {
  const h = hues[hue]
  const n = hash(seed)
  const m = motif ?? (['waves', 'skyline', 'rings', 'beams'] as const)[n % 4]
  const id = `a${n}`
  const ox = 20 + (n % 60)
  const oy = 15 + ((n >> 3) % 40)
  return (
    <svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={h.to} />
          <stop offset="1" stopColor="#080910" />
        </linearGradient>
        <radialGradient id={`${id}r`} cx={`${ox}%`} cy={`${oy}%`} r="70%">
          <stop offset="0" stopColor={h.from} stopOpacity=".95" />
          <stop offset=".45" stopColor={h.from} stopOpacity=".25" />
          <stop offset="1" stopColor={h.from} stopOpacity="0" />
        </radialGradient>
        <filter id={`${id}b`}>
          <feGaussianBlur stdDeviation="14" />
        </filter>
      </defs>
      <rect width="400" height="260" fill={`url(#${id}g)`} />
      <rect width="400" height="260" fill={`url(#${id}r)`} />
      <circle cx={380 - ox * 2} cy={200 - oy} r="70" fill="#8957FF" opacity=".35" filter={`url(#${id}b)`} />
      {m === 'waves' &&
        [0, 1, 2, 3, 4].map((i) => (
          <path
            key={i}
            d={`M0 ${170 + i * 18} C 90 ${150 + i * 18}, 160 ${200 + i * 16}, 260 ${172 + i * 18} S 380 ${160 + i * 18}, 400 ${176 + i * 18}`}
            fill="none"
            stroke="#fff"
            strokeOpacity={0.22 - i * 0.035}
            strokeWidth="1.4"
          />
        ))}
      {m === 'skyline' && (
        <g fill="#080910" opacity=".85">
          {Array.from({ length: 14 }, (_, i) => {
            const w = 22 + ((n >> i) % 16)
            const hh = 40 + ((n >> (i + 2)) % 90)
            return <rect key={i} x={i * 30 - 6} y={260 - hh} width={w} height={hh} rx="2" />
          })}
          {Array.from({ length: 22 }, (_, i) => (
            <rect key={`w${i}`} x={(i * 53) % 400} y={190 + ((i * 17) % 50)} width="3" height="3" fill={h.from} opacity=".9" />
          ))}
        </g>
      )}
      {m === 'rings' &&
        [40, 70, 100, 130].map((r, i) => (
          <circle key={r} cx={300 - ox} cy={150} r={r} fill="none" stroke="#fff" strokeOpacity={0.24 - i * 0.05} strokeWidth="1.2" />
        ))}
      {m === 'beams' &&
        [0, 1, 2, 3].map((i) => (
          <path key={i} d={`M${60 + i * 90} 260 L${120 + i * 70 + ox} 0`} stroke={i % 2 ? '#fff' : h.from} strokeOpacity=".22" strokeWidth={18 - i * 3} filter={`url(#${id}b)`} />
        ))}
    </svg>
  )
}

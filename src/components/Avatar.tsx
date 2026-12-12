import { hues, type Hue } from '../data/demo'

export function Avatar({ initials, hue = 'violet', size = 44, ring }: { initials: string; hue?: Hue; size?: number; ring?: boolean }) {
  const h = hues[hue]
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-full font-bold text-white ${ring ? 'ring-2 ring-lime/70 ring-offset-2 ring-offset-ink' : ''}`}
      style={{ width: size, height: size, fontSize: size * 0.34, background: `linear-gradient(140deg, ${h.from}, ${h.to})` }}
    >
      {initials}
    </span>
  )
}

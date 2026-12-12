import { motion } from 'framer-motion'
import type { LucideIcon } from 'lucide-react'
import { hues, type Hue } from '../data/demo'
import { item, press, spring } from '../lib/motion'

type Props = { icon: LucideIcon; label: string; hue: Hue; onClick: () => void; badge?: string }

/** Category tile for the home grid: tinted glass square with a glowing icon. */
export function ServiceTile({ icon: Icon, label, hue, onClick, badge }: Props) {
  const h = hues[hue]
  return (
    <motion.button
      variants={item}
      whileTap={press}
      whileHover={{ y: -3 }}
      transition={spring}
      onClick={onClick}
      className="group flex flex-col items-center gap-2 outline-none"
    >
      <span className="glass relative grid aspect-square w-full place-items-center rounded-[22px] transition-shadow duration-300 group-hover:shadow-[0_0_0_1px_rgba(255,255,255,.12)]">
        <span
          className="absolute inset-3 rounded-full opacity-40 blur-xl transition-opacity duration-300 group-hover:opacity-80"
          style={{ background: h.glow }}
        />
        <Icon className="relative size-[26px]" strokeWidth={1.7} style={{ color: h.text }} />
        {badge && (
          <span className="absolute -top-1.5 -right-1 rounded-full bg-lime px-1.5 py-0.5 text-[10px] font-extrabold text-ink">
            {badge}
          </span>
        )}
      </span>
      <span className="text-[12px] font-semibold text-white/80">{label}</span>
    </motion.button>
  )
}

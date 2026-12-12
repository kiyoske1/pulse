import { motion } from 'framer-motion'

/** Horizontal segmented chips with a sliding glass highlight. */
export function Chips<T extends string>({ items, value, onChange, id }: { items: { id: T; label: string }[]; value: T; onChange: (v: T) => void; id: string }) {
  return (
    <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 py-1">
      {items.map((c) => {
        const active = c.id === value
        return (
          <motion.button
            key={c.id}
            whileTap={{ scale: 0.94 }}
            onClick={() => onChange(c.id)}
            className={`relative h-10 shrink-0 rounded-full px-4 text-[14px] font-bold transition-colors duration-300 ${active ? 'text-ink' : 'text-white/70'}`}
          >
            {active && (
              <motion.span layoutId={`chip-${id}`} className="absolute inset-0 rounded-full bg-lime" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />
            )}
            {!active && <span className="absolute inset-0 rounded-full border border-white/10 bg-white/[0.04]" />}
            <span className="relative">{c.label}</span>
          </motion.button>
        )
      })}
    </div>
  )
}

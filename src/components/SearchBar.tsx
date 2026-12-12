import { motion } from 'framer-motion'
import { Mic, Search, X } from 'lucide-react'
import { useState } from 'react'
import { spring } from '../lib/motion'

type Props = {
  value?: string
  onChange?: (v: string) => void
  placeholder?: string
  onActivate?: () => void
  autoFocus?: boolean
  large?: boolean
}

/** Glass search field. With `onActivate` it acts as a button that opens global search. */
export function SearchBar({ value = '', onChange, placeholder = 'Что ищешь?', onActivate, autoFocus, large }: Props) {
  const [focused, setFocused] = useState(false)
  const h = large ? 'h-[60px] text-[17px]' : 'h-12 text-[15px]'
  return (
    <motion.label
      animate={{ boxShadow: focused ? '0 0 0 1px rgba(137,87,255,.6), 0 0 32px -6px rgba(137,87,255,.6)' : '0 0 0 1px rgba(255,255,255,0)' }}
      transition={spring}
      whileTap={onActivate ? { scale: 0.98 } : undefined}
      onClick={onActivate}
      className={`glass flex ${h} items-center gap-3 rounded-[20px] px-4 ${onActivate ? 'cursor-pointer' : ''}`}
    >
      <Search className="size-5 shrink-0 text-white/50" strokeWidth={2} />
      {onActivate ? (
        <span className="flex-1 font-medium text-white/45">{placeholder}</span>
      ) : (
        <input
          value={value}
          autoFocus={autoFocus}
          onChange={(e) => onChange?.(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          aria-label={placeholder}
          className="h-full flex-1 bg-transparent font-medium text-white outline-none placeholder:text-white/40"
        />
      )}
      {value && !onActivate ? (
        <button aria-label="Очистить" onClick={() => onChange?.('')} className="grid size-7 place-items-center rounded-full bg-white/10">
          <X className="size-4" />
        </button>
      ) : (
        <span className="grid size-8 place-items-center rounded-full bg-white/[0.06]">
          <Mic className="size-4 text-white/60" />
        </span>
      )}
    </motion.label>
  )
}

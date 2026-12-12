import { motion } from 'framer-motion'
import { ChevronLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { useApp } from '../lib/app'

/** Large-title header for pushed screens, with an iOS back chevron. */
export function ScreenHeader({ title, sub, right, backable = true }: { title: string; sub?: string; right?: ReactNode; backable?: boolean }) {
  const { back } = useApp()
  return (
    <header className="px-5 pt-3 pb-4">
      <div className="flex h-11 items-center justify-between">
        {backable ? (
          <motion.button whileTap={{ scale: 0.88 }} onClick={back} aria-label="Назад" className="glass grid size-11 place-items-center rounded-full">
            <ChevronLeft className="size-6" />
          </motion.button>
        ) : (
          <span />
        )}
        {right}
      </div>
      <h1 className="mt-4 text-[34px] leading-[1.05] font-extrabold tracking-[-0.03em]">{title}</h1>
      {sub && <p className="mt-1.5 text-[15px] text-white/50">{sub}</p>}
    </header>
  )
}

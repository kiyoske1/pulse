import { AnimatePresence, motion, type HTMLMotionProps } from 'framer-motion'
import { Loader2 } from 'lucide-react'
import type { ReactNode } from 'react'
import { press, spring } from '../lib/motion'

type Variant = 'lime' | 'violet' | 'ghost'

const styles: Record<Variant, string> = {
  lime: 'bg-lime text-ink shadow-[0_10px_40px_-10px_rgba(183,255,114,.7)]',
  violet: 'bg-violet text-white shadow-[0_10px_40px_-10px_rgba(137,87,255,.8)]',
  ghost: 'glass text-white',
}

type Props = Omit<HTMLMotionProps<'button'>, 'children'> & {
  variant?: Variant
  loading?: boolean
  icon?: ReactNode
  children: ReactNode
  full?: boolean
}

export function AnimatedButton({ variant = 'lime', loading, icon, children, full, className = '', disabled, ...rest }: Props) {
  return (
    <motion.button
      whileTap={disabled || loading ? undefined : press}
      whileHover={disabled || loading ? undefined : { scale: 1.015 }}
      transition={spring}
      disabled={disabled || loading}
      className={`relative inline-flex h-14 shrink-0 whitespace-nowrap items-center justify-center gap-2 overflow-hidden rounded-[20px] px-6 text-[15px] font-bold tracking-[-0.01em] transition-[opacity,background-color,box-shadow] duration-300 disabled:opacity-45 ${styles[variant]} ${full ? 'w-full shrink' : ''} ${className}`}
      {...rest}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={loading ? 'l' : 'c'}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.18 }}
          className="inline-flex items-center gap-2"
        >
          {loading ? <Loader2 className="size-5 animate-spin" /> : icon}
          {loading ? 'Секунду…' : children}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  )
}

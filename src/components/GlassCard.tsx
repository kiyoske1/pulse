import { motion, type HTMLMotionProps } from 'framer-motion'
import { item, press, spring } from '../lib/motion'

type Props = HTMLMotionProps<'div'> & { interactive?: boolean; strong?: boolean; stagger?: boolean }

/** Frosted surface used across the app. `interactive` adds press feedback, `stagger` joins a parent `list` animation. */
export function GlassCard({ interactive, strong, stagger, className = '', children, ...rest }: Props) {
  return (
    <motion.div
      variants={stagger ? item : undefined}
      whileTap={interactive ? press : undefined}
      whileHover={interactive ? { y: -2 } : undefined}
      transition={spring}
      role={interactive && rest.onClick ? 'button' : undefined}
      tabIndex={interactive && rest.onClick ? 0 : undefined}
      onKeyDown={
        interactive && rest.onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                ;(e.currentTarget as HTMLDivElement).click()
              }
            }
          : undefined
      }
      className={`${strong ? 'glass-strong' : 'glass'} relative overflow-hidden rounded-[28px] ${interactive ? 'cursor-pointer select-none' : ''} ${className}`}
      {...rest}
    >
      {children}
    </motion.div>
  )
}

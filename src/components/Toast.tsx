import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, Info } from 'lucide-react'
import { useApp } from '../lib/app'

/** Toast stack pinned under the status bar. Push messages with `useApp().toast(text)`. */
export function Toasts() {
  const { toasts } = useApp()
  return (
    <div className="pointer-events-none absolute inset-x-0 top-[max(env(safe-area-inset-top),14px)] z-[60] flex flex-col items-center gap-2 px-4 sm:top-12" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: -24, scale: 0.9, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -16, scale: 0.94, filter: 'blur(6px)' }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            className="glass-strong flex max-w-full items-center gap-2.5 rounded-full py-2.5 pr-5 pl-3 text-[14px] font-semibold"
          >
            {t.kind === 'success' ? <CheckCircle2 className="size-5 shrink-0 text-lime" /> : <Info className="size-5 shrink-0 text-violet-soft" />}
            {t.text}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

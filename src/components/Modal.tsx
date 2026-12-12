import { AnimatePresence, motion, useDragControls } from 'framer-motion'
import { X } from 'lucide-react'
import { useEffect, type ReactNode } from 'react'

type Props = { open: boolean; onClose: () => void; title?: string; children: ReactNode; tall?: boolean }

/** iOS-style bottom sheet: spring in, drag the grabber down (or tap backdrop / Esc) to dismiss. */
export function Modal({ open, onClose, title, children, tall }: Props) {
  const drag = useDragControls()
  useEffect(() => {
    if (!open) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <div className="absolute inset-0 z-50 flex flex-col justify-end">
          <motion.div
            className="absolute inset-0 bg-black/55 backdrop-blur-[3px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className={`glass-strong relative flex flex-col rounded-t-[36px] border-b-0 pb-[max(env(safe-area-inset-bottom),20px)] ${tall ? 'h-[88%]' : 'max-h-[88%]'}`}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 340, damping: 34 }}
            drag="y"
            dragControls={drag}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, i) => (i.offset.y > 110 || i.velocity.y > 600) && onClose()}
          >
            <div className="flex cursor-grab touch-none justify-center pt-3 pb-2 active:cursor-grabbing" onPointerDown={(e) => drag.start(e)}>
              <span className="h-1.5 w-10 rounded-full bg-white/25" />
            </div>
            {title && (
              <div className="flex items-center justify-between px-6 pb-3" onPointerDown={(e) => drag.start(e)}>
                <h2 className="text-[22px] font-extrabold tracking-[-0.02em]">{title}</h2>
                <motion.button whileTap={{ scale: 0.85 }} onClick={onClose} aria-label="Закрыть" className="grid size-9 place-items-center rounded-full bg-white/[0.08]">
                  <X className="size-[18px]" />
                </motion.button>
              </div>
            )}
            <div className="no-scrollbar flex-1 overflow-y-auto px-6">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

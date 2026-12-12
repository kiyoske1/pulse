import { AnimatePresence, motion } from 'framer-motion'
import { Bell, Home, Map, User } from 'lucide-react'
import { isTab, useApp, type Tab } from '../lib/app'
import { PulseMark } from './PulseMark'

const items: { id: Tab; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Главная', icon: Home },
  { id: 'map', label: 'Карта', icon: Map },
  { id: 'notifications', label: 'Уведомления', icon: Bell },
  { id: 'profile', label: 'Профиль', icon: User },
]

/** Floating glass tab bar with a glowing central PULSE action button. Hidden on pushed screens. */
export function BottomNavigation() {
  const { screen, go, openSheet, sheet, unread } = useApp()
  const visible = isTab(screen)

  const tab = (t: (typeof items)[number]) => {
    const active = screen === t.id
    const Icon = t.icon
    return (
      <motion.button
        key={t.id}
        whileTap={{ scale: 0.86 }}
        onClick={() => go(t.id)}
        aria-label={t.label}
        aria-current={active ? 'page' : undefined}
        className="relative flex h-14 flex-1 flex-col items-center justify-center gap-1"
      >
        {active && (
          <motion.span layoutId="tab-glow" className="absolute inset-x-1.5 inset-y-1 rounded-[20px] bg-white/[0.07]" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />
        )}
        <span className="relative">
          <Icon className={`size-[22px] transition-colors duration-300 ${active ? 'text-lime' : 'text-white/55'}`} strokeWidth={active ? 2.2 : 1.8} />
          {t.id === 'notifications' && unread > 0 && (
            <motion.span
              key={unread}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="absolute -top-1.5 -right-2 grid h-4 min-w-4 place-items-center rounded-full bg-violet px-1 text-[10px] font-extrabold text-white"
            >
              {unread}
            </motion.span>
          )}
        </span>
        <span className={`relative text-[10px] font-bold transition-colors duration-300 ${active ? 'text-white' : 'text-white/45'}`}>{t.label}</span>
      </motion.button>
    )
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.nav
          initial={{ y: 120, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 120, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="absolute inset-x-3 bottom-[max(env(safe-area-inset-bottom),12px)] z-40"
          aria-label="Основная навигация"
        >
          <div className="glass-strong flex items-center rounded-[30px] px-1.5 py-1.5">
            {items.slice(0, 2).map(tab)}
            <div className="relative flex w-[76px] shrink-0 justify-center">
              <motion.button
                onClick={() => openSheet(sheet === 'pulse' ? null : 'pulse')}
                whileTap={{ scale: 0.88 }}
                whileHover={{ scale: 1.06 }}
                animate={{ rotate: sheet === 'pulse' ? 45 : 0 }}
                transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                aria-label="Быстрые действия PULSE"
                className="relative -mt-9 grid size-[64px] place-items-center rounded-full"
              >
                <span className="ping-soft absolute inset-0 rounded-full bg-violet/40" />
                <span className="absolute -inset-2 rounded-full bg-violet/40 blur-xl" />
                <span className="absolute inset-0 rounded-full bg-[conic-gradient(from_200deg,#8957FF,#B7FF72,#8957FF)] p-[2px]">
                  <span className="block size-full rounded-full bg-[radial-gradient(circle_at_30%_25%,#a27cff,#5a2fd6_55%,#2a1270)]" />
                </span>
                <PulseMark className="relative size-8 text-white" />
              </motion.button>
            </div>
            {items.slice(2).map(tab)}
          </div>
        </motion.nav>
      )}
    </AnimatePresence>
  )
}

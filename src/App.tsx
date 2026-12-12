import { AnimatePresence, MotionConfig, motion, type Variants } from 'framer-motion'
import { BatteryFull, Signal, Wifi } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { BottomNavigation } from './components/BottomNavigation'
import { PulseMark } from './components/PulseMark'
import { Toasts } from './components/Toast'
import { AppProvider, isTab, useApp, type Screen } from './lib/app'
import { AuthProvider } from './lib/auth'
import { Admin } from './screens/Admin'
import { CartBar, Delivery } from './screens/Delivery'
import { Events } from './screens/Events'
import { Home } from './screens/Home'
import { MapScreen } from './screens/MapScreen'
import { Notifications } from './screens/Notifications'
import { Profile } from './screens/Profile'
import { Services } from './screens/Services'
import { Sheets } from './screens/Sheets'
import { Taxi } from './screens/Taxi'

const screens: Record<Screen, () => ReactNode> = {
  home: Home,
  map: MapScreen,
  notifications: Notifications,
  profile: Profile,
  taxi: Taxi,
  delivery: Delivery,
  events: Events,
  services: Services,
  admin: Admin,
}

// Pushed screens slide like an iOS navigation stack; tab switches cross-fade with depth.
const transition: Variants = {
  enter: ({ dir, push }: { dir: number; push: boolean }) =>
    push ? { x: dir > 0 ? '100%' : '-28%', opacity: dir > 0 ? 1 : 0.6, scale: 1, filter: 'blur(0px)' } : { opacity: 0, scale: 0.97, x: 0, filter: 'blur(8px)' },
  center: { x: 0, opacity: 1, scale: 1, filter: 'blur(0px)', transition: { type: 'spring', stiffness: 300, damping: 34, mass: 0.9 } },
  exit: ({ dir, push }: { dir: number; push: boolean }) =>
    push
      ? { x: dir > 0 ? '-28%' : '100%', opacity: dir > 0 ? 0.5 : 1, transition: { type: 'spring', stiffness: 300, damping: 34 } }
      : { opacity: 0, scale: 1.02, filter: 'blur(8px)', transition: { duration: 0.18 } },
}

function Clock() {
  const [t, setT] = useState(() => new Date())
  useEffect(() => {
    const i = setInterval(() => setT(new Date()), 15000)
    return () => clearInterval(i)
  }, [])
  return <>{t.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}</>
}

function Shell() {
  const { screen, direction } = useApp()
  const [prev, setPrev] = useState(screen)
  const [push, setPush] = useState(false)
  if (prev !== screen) {
    setPush(!isTab(screen) || !isTab(prev))
    setPrev(screen)
  }
  const View = screens[screen]

  return (
    <div className="relative flex h-full items-center justify-center gap-16 overflow-hidden bg-ink">
      <div className="aurora pointer-events-none absolute -inset-[10%] opacity-70 max-sm:hidden" />

      <aside className="relative hidden w-[300px] lg:block">
        <span className="grid size-14 place-items-center rounded-[18px] bg-gradient-to-br from-violet to-[#4a22c4] shadow-[0_12px_40px_-8px_rgba(137,87,255,.9)]">
          <PulseMark className="size-8 text-lime" />
        </span>
        <h1 className="font-display mt-6 text-[44px] leading-[1.02] font-semibold tracking-[-0.02em]">PULSE</h1>
        <p className="mt-3 text-[17px] leading-relaxed text-white/60">Городское суперприложение Тирасполя: такси, доставка, афиша, мастера и карта в одном касании.</p>
        <p className="mt-6 text-[13px] text-white/35">Интерактивный прототип на демо-данных. Нажимайте всё: центральная кнопка, корзина, маршрут на карте, заказ такси.</p>
      </aside>

      <div className="grain relative h-full w-full overflow-hidden bg-ink sm:h-[min(860px,calc(100vh-40px))] sm:w-[400px] sm:rounded-[56px] sm:border sm:border-white/10 sm:shadow-[0_0_0_10px_#11131c,0_0_0_11px_rgba(255,255,255,.08),0_60px_120px_-20px_rgba(0,0,0,.9),0_0_120px_-30px_rgba(137,87,255,.5)]">
        <div className="aurora pointer-events-none absolute -inset-[20%] opacity-90" />

        {/* iOS status bar (frame only; on phones the real one is used) */}
        <div className="absolute inset-x-0 top-0 z-[45] hidden h-12 items-center justify-between px-8 pt-1 text-[15px] font-bold sm:flex">
          <Clock />
          <span className="absolute top-3 left-1/2 h-[30px] w-[110px] -translate-x-1/2 rounded-full bg-black" />
          <span className="flex items-center gap-1.5">
            <Signal className="size-4" /> <Wifi className="size-4" /> <BatteryFull className="size-5" />
          </span>
        </div>

        <div className="absolute inset-0 pt-[env(safe-area-inset-top)] sm:pt-12">
          <div className="relative h-full">
            <AnimatePresence initial={false} custom={{ dir: direction, push }} mode="popLayout">
              <motion.main
                key={screen}
                custom={{ dir: direction, push }}
                variants={transition}
                initial="enter"
                animate="center"
                exit="exit"
                className={`no-scrollbar absolute inset-0 bg-transparent ${screen === 'map' ? 'overflow-hidden' : 'overflow-y-auto overscroll-contain'}`}
              >
                <View />
              </motion.main>
            </AnimatePresence>
          </div>
        </div>

        <div className={`pointer-events-none absolute inset-x-0 bottom-0 z-30 h-32 bg-gradient-to-t from-ink via-ink/70 to-transparent transition-opacity duration-500 ${isTab(screen) && screen !== 'map' ? 'opacity-100' : 'opacity-0'}`} />
        {screen === 'delivery' && <CartBar />}
        <BottomNavigation />
        <Sheets />
        <Toasts />
        <span className="pointer-events-none absolute bottom-2 left-1/2 z-[70] hidden h-[5px] w-[134px] -translate-x-1/2 rounded-full bg-white/70 sm:block" />
      </div>
    </div>
  )
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <AppProvider>
          <Shell />
        </AppProvider>
      </AuthProvider>
    </MotionConfig>
  )
}

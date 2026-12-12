import { AnimatePresence, motion } from 'framer-motion'
import { Bell, CalendarDays, Car, ChevronRight, CreditCard, Globe, Heart, LogOut, Moon, Plus, ShieldCheck, ShoppingBag, Sparkles, Wrench } from 'lucide-react'
import { useState } from 'react'
import { AnimatedButton } from '../components/AnimatedButton'
import { Avatar } from '../components/Avatar'
import { GlassCard } from '../components/GlassCard'
import { Modal } from '../components/Modal'
import { events, orders, pros, user, venues } from '../data/demo'
import { money, useApp } from '../lib/app'
import { useAuth } from '../lib/auth'
import { hasBackend } from '../lib/supabase'
import { AdminEntry, MyRequests, SignInCard } from './Account'
import { item, list, press } from '../lib/motion'

const orderIcon = { taxi: Car, delivery: ShoppingBag, service: Wrench, event: CalendarDays }

export function Profile() {
  const { balance, topUp, toast, favorites, openSheet, go } = useApp()
  const { session, profile, email, signOut } = useAuth()
  const signedIn = !!session
  const displayName = signedIn ? profile?.name || email || 'Гость' : hasBackend ? 'Гость' : user.name
  const initials = displayName.split(/[\s@.]+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('') || 'P'
  const [topOpen, setTopOpen] = useState(false)
  const [amount, setAmount] = useState(200)
  const [settings, setSettings] = useState({ push: true, dark: true, faceid: false })

  const favItems = [
    ...venues.filter((v) => favorites.includes(v.id)).map((v) => ({ id: v.id, name: v.name, sub: v.tags, go: () => go('delivery') })),
    ...events.filter((e) => favorites.includes(e.id)).map((e) => ({ id: e.id, name: e.title, sub: `${e.date}, ${e.time}`, go: () => go('events') })),
    ...pros.filter((p) => favorites.includes(p.id)).map((p) => ({ id: p.id, name: p.name, sub: p.title, go: () => go('services') })),
  ]

  return (
    <motion.div variants={list} initial="hidden" animate="show" className="px-5 pt-3 pb-36">
      <motion.div variants={item} className="flex flex-col items-center pt-4 text-center">
        <div className="relative">
          <motion.span className="absolute -inset-3 rounded-full bg-violet/40 blur-2xl" animate={{ opacity: [0.5, 0.9, 0.5] }} transition={{ duration: 4, repeat: Infinity }} />
          <Avatar initials={initials} size={92} ring />
        </div>
        <h1 className="mt-4 text-[26px] font-extrabold tracking-[-0.02em]">{displayName}</h1>
        <p className="text-[14px] text-white/50">{signedIn ? email : hasBackend ? 'Вы не вошли' : `${user.phone} · демо-профиль`}</p>
        {(signedIn || !hasBackend) && <span className="mt-2 flex items-center gap-1.5 rounded-full bg-lime/12 px-3 py-1 text-[12px] font-bold text-lime">
          <Sparkles className="size-3.5" /> {user.level}
        </span>}
      </motion.div>

      {hasBackend && !signedIn && <SignInCard />}
      <AdminEntry />

      {/* Balance */}
      <motion.div variants={item} className="relative mt-6 overflow-hidden rounded-[32px] border border-white/10 p-5" style={{ background: 'linear-gradient(135deg, #5a2fd6 0%, #2a1470 45%, #10121b 100%)' }}>
        <motion.span className="absolute -top-20 -right-16 size-56 rounded-full bg-lime/25 blur-3xl" animate={{ x: [0, -20, 0], y: [0, 14, 0] }} transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }} />
        <p className="relative text-[13px] font-bold text-white/60">Баланс PULSE · демо</p>
        <p className="relative mt-1 font-display text-[34px] leading-none font-semibold tracking-[-0.02em] tabular-nums">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={balance} initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -16, opacity: 0 }} className="inline-block">
              {money(balance)}
            </motion.span>
          </AnimatePresence>
        </p>
        <p className="relative mt-1 text-[13px] font-semibold text-lime">+{user.bonus} бонусов</p>
        <div className="relative mt-5 flex gap-2">
          <motion.button whileTap={press} onClick={() => setTopOpen(true)} className="flex h-11 items-center gap-1.5 rounded-2xl bg-white px-4 text-[14px] font-extrabold text-ink">
            <Plus className="size-4" strokeWidth={3} /> Пополнить
          </motion.button>
          <motion.button whileTap={press} onClick={() => openSheet('payments')} className="flex h-11 items-center gap-1.5 rounded-2xl bg-white/12 px-4 text-[14px] font-bold backdrop-blur-md">
            <CreditCard className="size-4" /> Платежи
          </motion.button>
        </div>
      </motion.div>

      {signedIn && <MyRequests />}

      {/* Orders */}
      <motion.h2 variants={item} className="mt-8 mb-3 text-[20px] font-extrabold">История заказов · демо</motion.h2>
      <GlassCard stagger className="divide-y divide-white/[0.06]">
        {orders.map((o) => {
          const I = orderIcon[o.kind]
          return (
            <button key={o.id} onClick={() => toast('Квитанция открыта (демо)', 'info')} className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-white/[0.03]">
              <span className="grid size-10 place-items-center rounded-2xl bg-white/[0.06]"><I className="size-5 text-violet-soft" /></span>
              <span className="flex-1">
                <span className="block truncate text-[14px] font-bold">{o.title}</span>
                <span className="block truncate text-[12px] text-white/45">{o.sub} · {o.date}</span>
              </span>
              <span className="text-[14px] font-extrabold tabular-nums">{money(o.sum)}</span>
            </button>
          )
        })}
      </GlassCard>

      {/* Favorites */}
      <motion.h2 variants={item} className="mt-8 mb-3 flex items-center gap-2 text-[20px] font-extrabold">
        Избранное <span className="text-[14px] text-white/40">{favItems.length}</span>
      </motion.h2>
      <motion.div variants={item} className="no-scrollbar -mx-5 flex gap-2.5 overflow-x-auto px-5">
        {favItems.map((f) => (
          <motion.button key={f.id} whileTap={press} onClick={f.go} className="glass w-[168px] shrink-0 rounded-[22px] p-4 text-left">
            <Heart className="size-4 fill-lime text-lime" />
            <p className="mt-3 line-clamp-2 text-[14px] leading-tight font-bold">{f.name}</p>
            <p className="mt-1 truncate text-[11px] text-white/45">{f.sub}</p>
          </motion.button>
        ))}
        {!favItems.length && <p className="text-[14px] text-white/45">Отмечайте сердечком события, заведения и мастеров.</p>}
      </motion.div>

      {/* Settings */}
      <motion.h2 variants={item} className="mt-8 mb-3 text-[20px] font-extrabold">Настройки</motion.h2>
      <GlassCard stagger className="divide-y divide-white/[0.06]">
        {[
          { k: 'push' as const, i: Bell, l: 'Push-уведомления' },
          { k: 'dark' as const, i: Moon, l: 'Тёмная тема' },
          { k: 'faceid' as const, i: ShieldCheck, l: 'Вход по Face ID' },
        ].map(({ k, i: I, l }) => (
          <div key={k} className="flex items-center gap-3 px-4 py-3">
            <I className="size-5 text-white/60" />
            <span className="flex-1 text-[14px] font-semibold">{l}</span>
            <Toggle on={settings[k]} onChange={() => setSettings((s) => ({ ...s, [k]: !s[k] }))} label={l} />
          </div>
        ))}
        <button onClick={() => toast('Доступен только русский язык в прототипе', 'info')} className="flex w-full items-center gap-3 px-4 py-3.5 text-left">
          <Globe className="size-5 text-white/60" />
          <span className="flex-1 text-[14px] font-semibold">Язык</span>
          <span className="text-[13px] text-white/45">Русский</span>
          <ChevronRight className="size-4 text-white/35" />
        </button>
        <button onClick={() => (signedIn ? signOut().then(() => toast('Вы вышли из аккаунта', 'info')) : toast(hasBackend ? 'Вы не вошли' : 'Выход отключён в демо', 'info'))} className="flex w-full items-center gap-3 px-4 py-3.5 text-left text-[#ff8a9e]">
          <LogOut className="size-5" />
          <span className="flex-1 text-[14px] font-semibold">Выйти</span>
        </button>
      </GlassCard>

      <Modal open={topOpen} onClose={() => setTopOpen(false)} title="Пополнить баланс">
        <p className="font-display text-center text-[44px] font-semibold tabular-nums">{money(amount)}</p>
        <div className="mt-4 grid grid-cols-4 gap-2">
          {[50, 100, 200, 500].map((v) => (
            <motion.button key={v} whileTap={press} onClick={() => setAmount(v)} className={`h-12 rounded-2xl text-[15px] font-extrabold transition-colors duration-300 ${amount === v ? 'bg-lime text-ink' : 'bg-white/[0.06]'}`}>
              {v}
            </motion.button>
          ))}
        </div>
        <p className="mt-4 flex items-center gap-2 text-[13px] text-white/50"><CreditCard className="size-4" />Карта •• 4821 (демо, деньги не списываются)</p>
        <AnimatedButton full className="mt-5 mb-2" onClick={() => { topUp(amount); toast(`Баланс пополнен на ${money(amount)}`); setTopOpen(false) }}>
          Пополнить
        </AnimatedButton>
      </Modal>
    </motion.div>
  )
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: () => void; label: string }) {
  return (
    <button role="switch" aria-checked={on} aria-label={label} onClick={onChange} className={`flex h-[30px] w-[50px] items-center rounded-full p-[3px] transition-colors duration-300 ${on ? 'justify-end bg-lime' : 'justify-start bg-white/15'}`}>
      <motion.span layout transition={{ type: 'spring', stiffness: 600, damping: 32 }} className="size-6 rounded-full bg-white shadow-md" />
    </button>
  )
}

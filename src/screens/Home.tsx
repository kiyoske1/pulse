import { motion } from 'framer-motion'
import {
  Bell,
  CalendarDays,
  Car,
  ChevronDown,
  ChevronRight,
  CloudSun,
  CreditCard,
  Droplets,
  Grid2x2,
  MapPin,
  MapPinned,
  ShoppingBag,
  Sparkles,
  Store,
  Wind,
  Wrench,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Avatar } from '../components/Avatar'
import { BusinessCard } from '../components/BusinessCard'
import { EventCard } from '../components/EventCard'
import { GlassCard } from '../components/GlassCard'
import { PulseMark } from '../components/PulseMark'
import { SearchBar } from '../components/SearchBar'
import { ServiceTile } from '../components/ServiceTile'
import { Skeleton } from '../components/Skeleton'
import { hues, offers, pros, user, venues } from '../data/demo'
import { useEvents } from '../lib/events'
import { useAuth } from '../lib/auth'
import { hasBackend } from '../lib/supabase'
import { fetchWeather, useLive } from '../lib/live'
import { useApp } from '../lib/app'
import { item, list, press, spring } from '../lib/motion'

let firstLoad = true

const greeting = () => {
  const h = new Date().getHours()
  if (h < 5) return 'Доброй ночи'
  if (h < 12) return 'Доброе утро'
  if (h < 18) return 'Добрый день'
  return 'Добрый вечер'
}

export function Home() {
  const { go, openSheet, unread, cartCount, toast, setMapMode } = useApp()
  const [loading, setLoading] = useState(firstLoad)
  const { profile, session } = useAuth()
  const firstName = session ? (profile?.name ?? '').split(' ')[0] : hasBackend ? '' : user.first
  const weather = useLive('weather-v1', fetchWeather, 20 * 60 * 1000)
  const w = weather.data

  useEffect(() => {
    if (!firstLoad) return
    const t = setTimeout(() => {
      firstLoad = false
      setLoading(false)
    }, 1100)
    return () => clearTimeout(t)
  }, [])

  const tiles = [
    { icon: Car, label: 'Такси', hue: 'violet' as const, on: () => go('taxi') },
    { icon: ShoppingBag, label: 'Доставка', hue: 'lime' as const, on: () => go('delivery'), badge: cartCount ? String(cartCount) : undefined },
    { icon: Store, label: 'Магазины', hue: 'sky' as const, on: () => { setMapMode('places'); go('map') } },
    { icon: CalendarDays, label: 'Афиша', hue: 'rose' as const, on: () => go('events') },
    { icon: Wrench, label: 'Услуги', hue: 'amber' as const, on: () => go('services') },
    { icon: MapPinned, label: 'Карта', hue: 'teal' as const, on: () => { setMapMode('places'); go('map') } },
    { icon: CreditCard, label: 'Платежи', hue: 'violet' as const, on: () => openSheet('payments') },
    { icon: Grid2x2, label: 'Ещё', hue: 'sky' as const, on: () => openSheet('more') },
  ]

  const { events } = useEvents()
  const today = events.filter((e) => e.when !== 'week').slice(0, 6)
  const rail = today.length ? today : events.slice(0, 6)

  return (
    <motion.div variants={list} initial="hidden" animate="show" className="px-5 pb-36">
      {/* Top bar */}
      <motion.header variants={item} className="flex items-center justify-between pt-2">
        <div className="flex items-center gap-2.5">
          <span className="relative grid size-10 place-items-center rounded-[14px] bg-gradient-to-br from-violet to-[#4a22c4] shadow-[0_8px_24px_-6px_rgba(137,87,255,.8)]">
            <PulseMark className="size-6 text-lime" />
          </span>
          <div>
            <p className="font-display text-[17px] leading-none font-semibold tracking-[0.04em]">PULSE</p>
            <button onClick={() => toast('Пока PULSE работает в Тирасполе', 'info')} className="mt-1 flex items-center gap-1 text-[12px] font-semibold text-white/55">
              <MapPin className="size-3 text-lime" /> Тирасполь <ChevronDown className="size-3" />
            </button>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          <motion.button whileTap={press} onClick={() => go('notifications')} aria-label="Уведомления" className="glass relative grid size-11 place-items-center rounded-full">
            <Bell className="size-5" />
            {unread > 0 && <span className="absolute top-2.5 right-3 size-2 rounded-full bg-lime shadow-[0_0_10px_#B7FF72]" />}
          </motion.button>
          <motion.button whileTap={press} onClick={() => go('profile')} aria-label="Профиль">
            <Avatar initials={(session ? profile?.name || session.user.email || 'P' : hasBackend ? 'P' : user.initials).slice(0, 2).toUpperCase()} ring />
          </motion.button>
        </div>
      </motion.header>

      {/* Greeting + search */}
      <motion.div variants={item} className="mt-7">
        <p className="text-[15px] font-semibold text-white/50">{greeting()}{firstName ? `, ${firstName}` : ''}</p>
        <h1 className="mt-1 text-[32px] leading-[1.08] font-extrabold tracking-[-0.03em]">
          Весь город <span className="text-gradient">в одном касании</span>
        </h1>
      </motion.div>
      <motion.div variants={item} className="mt-5">
        <SearchBar large onActivate={() => openSheet('search')} />
      </motion.div>

      {/* Categories */}
      <motion.div variants={list} className="mt-6 grid grid-cols-4 gap-x-3 gap-y-4">
        {tiles.map((t) => (
          <ServiceTile key={t.label} icon={t.icon} label={t.label} hue={t.hue} onClick={t.on} badge={t.badge} />
        ))}
      </motion.div>

      {/* Weather + live taxi */}
      <div className="mt-7 grid grid-cols-[1.15fr_1fr] gap-3">
        <GlassCard stagger className="p-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[12px] font-bold text-white/50">Тирасполь, сейчас</p>
              {w ? (
                <p className="font-display mt-1 text-[38px] leading-none font-medium">{w.temp > 0 ? '+' : ''}{w.temp}°</p>
              ) : weather.error ? (
                <p className="font-display mt-1 text-[38px] leading-none font-medium text-white/30">—</p>
              ) : (
                <Skeleton className="mt-1 h-[38px] w-16 rounded-xl" />
              )}
            </div>
            <CloudSun className="size-9 text-violet-soft" strokeWidth={1.5} />
          </div>
          <p className="mt-2 text-[12px] font-semibold text-white/70">
            {w ? `${w.text}, ощущается ${w.feels}°` : weather.error ? 'Нет связи с сервисом погоды' : 'Загружаем погоду…'}
          </p>
          {w && (
            <div className="mt-2 flex gap-3 text-[11px] font-semibold text-white/45">
              <span className="flex items-center gap-1"><Wind className="size-3" />{w.wind} м/с</span>
              <span className="flex items-center gap-1"><Droplets className="size-3" />{w.humidity}%</span>
            </div>
          )}
        </GlassCard>
        <GlassCard stagger interactive onClick={() => go('taxi')} className="flex flex-col justify-between p-4">
          <div className="absolute -top-8 -right-8 size-28 rounded-full bg-violet/40 blur-2xl" />
          <span className="relative flex items-center gap-1.5 text-[12px] font-bold text-lime">
            <span className="relative flex size-2"><span className="ping-soft absolute inset-0 rounded-full bg-lime" /><span className="relative size-2 rounded-full bg-lime" /></span>
            12 машин рядом
          </span>
          <div className="relative">
            <p className="text-[22px] leading-tight font-extrabold">Такси<br />за 3 мин</p>
            <p className="mt-1 flex items-center text-[12px] font-semibold text-white/55">от 20 руб. <ChevronRight className="size-4" /></p>
          </div>
        </GlassCard>
      </div>

      {/* Today in the city */}
      <SectionTitle title="Сегодня в городе" action="Вся афиша" onAction={() => go('events')} />
      <div className="no-scrollbar -mx-5 flex snap-x gap-3 overflow-x-auto px-5 pb-1">
        {loading
          ? [0, 1].map((i) => (
              <div key={i} className="w-[232px] shrink-0">
                <Skeleton className="h-[120px] rounded-[26px]" />
                <Skeleton className="mt-3 h-4 w-3/4" />
                <Skeleton className="mt-2 h-3 w-1/2" />
              </div>
            ))
          : rail.map((e) => <EventCard key={e.id} event={e} variant="compact" onOpen={() => go('events')} />)}
      </div>

      {/* Popular */}
      <SectionTitle title="Популярное рядом" action="На карте" onAction={() => { setMapMode('places'); go('map') }} />
      <motion.div variants={list} className="no-scrollbar -mx-5 flex snap-x gap-3 overflow-x-auto px-5 pb-1">
        {loading
          ? [0, 1, 2].map((i) => <Skeleton key={i} className="h-[200px] w-[156px] shrink-0 rounded-[26px]" />)
          : [
              ...venues.slice(0, 4).map((v) => (
                <BusinessCard key={v.id} layout="tile" id={v.id} name={v.name} tags={v.tags} rating={v.rating} hue={v.hue} onOpen={() => go('delivery')} />
              )),
              ...pros.slice(0, 2).map((p) => (
                <BusinessCard key={p.id} layout="tile" id={p.id} name={p.name} tags={p.title} rating={p.rating} hue={p.hue} onOpen={() => go('services')} />
              )),
            ]}
      </motion.div>

      {/* Personal offers */}
      <SectionTitle title="Для вас" />
      <motion.div variants={list} className="grid grid-cols-2 gap-3">
        {offers.map((o, i) => {
          const h = hues[o.hue]
          return (
            <motion.button
              key={o.id}
              variants={item}
              whileTap={press}
              transition={spring}
              onClick={() => go(o.target)}
              className={`relative overflow-hidden rounded-[28px] border border-white/10 p-5 text-left ${i === 0 ? 'col-span-2 min-h-[150px]' : 'min-h-[140px]'}`}
              style={{ background: `linear-gradient(135deg, ${h.to}, #0d0f18 70%)` }}
            >
              <motion.span
                className="absolute -right-10 -bottom-12 size-44 rounded-full blur-2xl"
                style={{ background: h.glow }}
                animate={{ scale: [1, 1.15, 1], opacity: [0.7, 1, 0.7] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              />
              <Sparkles className="relative size-5" style={{ color: h.text }} />
              <p className={`relative mt-6 font-extrabold tracking-[-0.02em] ${i === 0 ? 'text-[28px]' : 'text-[20px]'}`}>{o.title}</p>
              <p className="relative mt-1 text-[13px] font-medium text-white/60">{o.sub}</p>
            </motion.button>
          )
        })}
      </motion.div>
    </motion.div>
  )
}

function SectionTitle({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <motion.div variants={item} className="mt-9 mb-4 flex items-end justify-between">
      <h2 className="text-[21px] font-extrabold tracking-[-0.02em]">{title}</h2>
      {action && (
        <button onClick={onAction} className="flex items-center text-[13px] font-bold text-violet-soft">
          {action} <ChevronRight className="size-4" />
        </button>
      )}
    </motion.div>
  )
}

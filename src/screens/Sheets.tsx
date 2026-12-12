import { AnimatePresence, motion } from 'framer-motion'
import {
  Bike,
  Bus,
  CalendarDays,
  Car,
  ChevronRight,
  CircleParking,
  Gift,
  HeartPulse,
  Home as HomeIcon,
  Landmark,
  MapPinned,
  Phone,
  Shield,
  ShoppingBag,
  Ticket,
  Trash2,
  Wifi,
  Wrench,
} from 'lucide-react'
import { useState } from 'react'
import { AnimatedButton } from '../components/AnimatedButton'
import { Modal } from '../components/Modal'
import { SearchBar } from '../components/SearchBar'
import { bills, events, hues, pros, venues, type Hue } from '../data/demo'
import { findItem, money, useApp, type Screen } from '../lib/app'
import { item, list, press, spring } from '../lib/motion'
import { Stepper } from './Delivery'

export function Sheets() {
  const { sheet, openSheet } = useApp()
  const close = () => openSheet(null)
  return (
    <>
      <PulseSheet open={sheet === 'pulse'} onClose={close} />
      <Modal open={sheet === 'more'} onClose={close} title="Ещё сервисы"><More /></Modal>
      <Modal open={sheet === 'payments'} onClose={close} title="Платежи"><Payments /></Modal>
      <Modal open={sheet === 'cart'} onClose={close} title="Корзина"><Cart /></Modal>
      <Modal open={sheet === 'search'} onClose={close} tall><Search /></Modal>
    </>
  )
}

/** Quick actions that bloom out of the central PULSE button. */
function PulseSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { go, setMapMode } = useApp()
  const actions: { i: typeof Car; l: string; s: string; hue: Hue; to: Screen }[] = [
    { i: Car, l: 'Такси', s: '3 мин', hue: 'violet', to: 'taxi' },
    { i: ShoppingBag, l: 'Доставка', s: '30 мин', hue: 'lime', to: 'delivery' },
    { i: Ticket, l: 'Афиша', s: '6 событий', hue: 'rose', to: 'events' },
    { i: Wrench, l: 'Мастер', s: 'онлайн', hue: 'amber', to: 'services' },
    { i: MapPinned, l: 'Карта', s: '12 мест', hue: 'teal', to: 'map' },
    { i: Bus, l: 'Маршрутки', s: 'схемы', hue: 'sky', to: 'map' },
  ]
  return (
    <AnimatePresence>
      {open && (
        <div className="absolute inset-0 z-[35]">
          <motion.div className="absolute inset-0 bg-ink/70 backdrop-blur-md" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            className="absolute inset-x-5 bottom-[calc(max(env(safe-area-inset-bottom),12px)+104px)]"
            initial="hidden"
            animate="show"
            exit="hidden"
            variants={{ hidden: { transition: { staggerChildren: 0.03, staggerDirection: -1 } }, show: { transition: { staggerChildren: 0.045 } } }}
          >
            <motion.p variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }} className="mb-4 text-center text-[13px] font-bold text-white/50">
              Что сделать сейчас?
            </motion.p>
            <div className="grid grid-cols-3 gap-3">
              {actions.map((a) => {
                const h = hues[a.hue]
                return (
                  <motion.button
                    key={a.l}
                    variants={{ hidden: { opacity: 0, y: 40, scale: 0.6 }, show: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 420, damping: 24 } } }}
                    whileTap={press}
                    onClick={() => { setMapMode(a.l === 'Маршрутки' ? 'transit' : 'places'); go(a.to) }}
                    className="glass-strong relative flex flex-col items-center gap-2 overflow-hidden rounded-[26px] py-5"
                  >
                    <span className="absolute -top-6 size-20 rounded-full blur-2xl" style={{ background: h.glow }} />
                    <a.i className="relative size-7" style={{ color: h.text }} strokeWidth={1.7} />
                    <span className="relative text-[14px] font-bold">{a.l}</span>
                    <span className="relative -mt-1.5 text-[11px] font-semibold text-white/45">{a.s}</span>
                  </motion.button>
                )
              })}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

function More() {
  const { toast, go, setMapMode } = useApp()
  const extra = [
    { i: Bus, l: 'Общественный транспорт', s: 'Схемы маршруток и троллейбусов' },
    { i: Bike, l: 'Прокат самокатов', s: 'Скоро в Тирасполе' },
    { i: CircleParking, l: 'Парковки', s: 'Свободные места в центре' },
    { i: HeartPulse, l: 'Запись к врачу', s: 'Поликлиники и частные клиники' },
    { i: Landmark, l: 'Госуслуги', s: 'Справки и заявления' },
    { i: Gift, l: 'Сертификаты', s: 'Подарки от заведений города' },
  ]
  return (
    <motion.div variants={list} initial="hidden" animate="show" className="space-y-2 pb-4">
      {extra.map((e) => (
        <motion.button key={e.l} variants={item} whileTap={press} onClick={() => (e.l === 'Общественный транспорт' ? (setMapMode('transit'), go('map')) : toast(`«${e.l}» появится в следующих версиях`, 'info'))} className="flex w-full items-center gap-3 rounded-[22px] bg-white/[0.04] p-3.5 text-left">
          <span className="grid size-11 place-items-center rounded-2xl bg-violet/15"><e.i className="size-5 text-violet-soft" /></span>
          <span className="flex-1">
            <span className="block text-[15px] font-bold">{e.l}</span>
            <span className="block text-[12px] text-white/45">{e.s}</span>
          </span>
          <ChevronRight className="size-4 text-white/30" />
        </motion.button>
      ))}
    </motion.div>
  )
}

const billIcon = { home: HomeIcon, phone: Phone, wifi: Wifi, shield: Shield }

function Payments() {
  const { toast, spend, balance } = useApp()
  const [paid, setPaid] = useState<string[]>([])
  const [busy, setBusy] = useState<string | null>(null)
  return (
    <div className="pb-4">
      <p className="text-[14px] text-white/50">Баланс: <span className="font-bold text-white">{money(balance)}</span></p>
      <motion.div variants={list} initial="hidden" animate="show" className="mt-4 space-y-2.5">
        {bills.map((b) => {
          const I = billIcon[b.icon]
          const done = paid.includes(b.id) || b.due === 0
          return (
            <motion.div key={b.id} variants={item} className="flex items-center gap-3 rounded-[22px] border border-white/[0.07] bg-white/[0.03] p-3.5">
              <span className="grid size-11 place-items-center rounded-2xl bg-white/[0.06]"><I className="size-5 text-violet-soft" /></span>
              <span className="flex-1">
                <span className="block text-[14px] font-bold">{b.name}</span>
                <span className="block text-[12px] text-white/45">{b.sub}</span>
              </span>
              {done ? (
                <motion.span initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={spring} className="rounded-full bg-lime/15 px-3 py-1.5 text-[12px] font-bold text-lime">
                  Оплачено
                </motion.span>
              ) : (
                <AnimatedButton
                  variant="violet"
                  className="h-10 rounded-[14px] px-3.5 text-[13px]"
                  loading={busy === b.id}
                  onClick={() => {
                    setBusy(b.id)
                    setTimeout(() => {
                      setBusy(null)
                      setPaid((p) => [...p, b.id])
                      spend(b.due)
                      toast(`${b.name}: оплачено ${money(b.due)}`)
                    }, 900)
                  }}
                >
                  {money(b.due)}
                </AnimatedButton>
              )}
            </motion.div>
          )
        })}
      </motion.div>
      <p className="mt-4 text-[12px] text-white/35">Демо-режим: реальные платежи не проводятся.</p>
    </div>
  )
}

function Cart() {
  const { cart, cartTotal, setQty, clearCart, toast, spend, openSheet } = useApp()
  const [busy, setBusy] = useState(false)
  const fee = cart.length ? 15 : 0
  if (!cart.length)
    return (
      <div className="flex flex-col items-center py-12 text-center">
        <ShoppingBag className="size-12 text-white/25" strokeWidth={1.4} />
        <p className="mt-3 text-[16px] font-bold">Корзина пуста</p>
        <p className="mt-1 text-[13px] text-white/45">Добавьте блюда или продукты из раздела «Доставка»</p>
      </div>
    )
  return (
    <div className="pb-4">
      <motion.div layout className="space-y-2">
        <AnimatePresence initial={false}>
          {cart.map((l) => {
            const it = findItem(l.venueId, l.itemId)
            const v = venues.find((x) => x.id === l.venueId)
            if (!it || !v) return null
            return (
              <motion.div key={l.itemId} layout initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 60, height: 0 }} transition={spring} className="flex items-center gap-3 rounded-[22px] bg-white/[0.04] p-3">
                <span className="size-11 shrink-0 rounded-2xl" style={{ background: `linear-gradient(140deg, ${hues[v.hue].from}, ${hues[v.hue].to})` }} />
                <span className="flex-1">
                  <span className="block text-[14px] leading-tight font-bold">{it.name}</span>
                  <span className="block text-[12px] text-white/45">{v.name} · {money(it.price * l.qty)}</span>
                </span>
                <Stepper qty={l.qty} onAdd={() => setQty(l.venueId, l.itemId, 1)} onRemove={() => setQty(l.venueId, l.itemId, -1)} />
              </motion.div>
            )
          })}
        </AnimatePresence>
      </motion.div>
      <div className="mt-4 space-y-1.5 text-[14px]">
        <p className="flex justify-between text-white/60"><span>Товары</span><span className="tabular-nums">{money(cartTotal)}</span></p>
        <p className="flex justify-between text-white/60"><span>Доставка</span><span className="tabular-nums">{money(fee)}</span></p>
        <p className="flex justify-between pt-1 text-[17px] font-extrabold"><span>Итого</span><span className="tabular-nums">{money(cartTotal + fee)}</span></p>
      </div>
      <div className="mt-5 flex gap-2">
        <AnimatedButton variant="ghost" aria-label="Очистить корзину" onClick={clearCart}><Trash2 className="size-5" /></AnimatedButton>
        <AnimatedButton
          full
          loading={busy}
          onClick={() => {
            setBusy(true)
            setTimeout(() => {
              setBusy(false)
              spend(cartTotal + fee)
              clearCart()
              openSheet(null)
              toast('Заказ оформлен · курьер будет через 30 мин')
            }, 1200)
          }}
        >
          Оформить · {money(cartTotal + fee)}
        </AnimatedButton>
      </div>
    </div>
  )
}

function Search() {
  const { go } = useApp()
  const [q, setQ] = useState('')
  const n = q.trim().toLowerCase()
  const results: { id: string; t: string; s: string; i: typeof Car; to: Screen }[] = n
    ? [
        ...venues.filter((v) => (v.name + v.tags + v.menu.map((m) => m.name).join()).toLowerCase().includes(n)).map((v) => ({ id: v.id, t: v.name, s: v.tags, i: ShoppingBag, to: 'delivery' as const })),
        ...events.filter((e) => (e.title + e.cat + e.place).toLowerCase().includes(n)).map((e) => ({ id: e.id, t: e.title, s: `${e.date} · ${e.place}`, i: CalendarDays, to: 'events' as const })),
        ...pros.filter((p) => (p.name + p.title).toLowerCase().includes(n)).map((p) => ({ id: p.id, t: p.name, s: p.title, i: Wrench, to: 'services' as const })),
      ]
    : []
  const hints = ['кофе', 'такси', 'электрик', 'джаз', 'брынза', 'уборка']
  return (
    <div className="pt-1 pb-6">
      <SearchBar value={q} onChange={setQ} autoFocus placeholder="Что ищешь?" />
      {!n ? (
        <>
          <p className="mt-6 mb-3 text-[13px] font-bold text-white/40">Часто ищут</p>
          <div className="flex flex-wrap gap-2">
            {hints.map((h) => (
              <motion.button key={h} whileTap={press} onClick={() => (h === 'такси' ? go('taxi') : setQ(h))} className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-[14px] font-semibold">
                {h}
              </motion.button>
            ))}
          </div>
        </>
      ) : (
        <motion.div key={n} variants={list} initial="hidden" animate="show" className="mt-4 space-y-1">
          {results.map((r) => (
            <motion.button key={r.id} variants={item} onClick={() => go(r.to)} className="flex w-full items-center gap-3 rounded-2xl p-3 text-left hover:bg-white/[0.04]">
              <span className="grid size-10 place-items-center rounded-xl bg-white/[0.06]"><r.i className="size-5 text-violet-soft" /></span>
              <span className="flex-1">
                <span className="block text-[15px] font-bold">{r.t}</span>
                <span className="block truncate text-[12px] text-white/45">{r.s}</span>
              </span>
              <ChevronRight className="size-4 text-white/30" />
            </motion.button>
          ))}
          {!results.length && <p className="py-10 text-center text-[14px] text-white/45">Ничего не нашли. Попробуйте «кофе» или «мастер».</p>}
        </motion.div>
      )}
    </div>
  )
}

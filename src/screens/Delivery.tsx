import { AnimatePresence, motion } from 'framer-motion'
import { BadgeCheck, Clock, ExternalLink, Minus, Plus, SearchX, ShoppingBag, Star } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Artwork } from '../components/Artwork'
import { BusinessCard } from '../components/BusinessCard'
import { Chips } from '../components/Chips'
import { Modal } from '../components/Modal'
import { ScreenHeader } from '../components/ScreenHeader'
import { SearchBar } from '../components/SearchBar'
import { Skeleton } from '../components/Skeleton'
import { deliveryCats, venues, type Venue } from '../data/demo'
import { loveSushi } from '../data/partners'
import { CopyButton, ExternalActions, PartnerNote } from '../components/ExternalActions'
import { money, useApp } from '../lib/app'
import { item, list, spring } from '../lib/motion'

export function Delivery() {
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('Все')
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState<Venue | null>(null)
  const [partner, setPartner] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 800)
    return () => clearTimeout(t)
  }, [])

  const needle = q.trim().toLowerCase()
  const shown = venues.filter(
    (v) =>
      (cat === 'Все' || v.cat === cat) &&
      (!needle || v.name.toLowerCase().includes(needle) || v.tags.toLowerCase().includes(needle) || v.menu.some((m) => m.name.toLowerCase().includes(needle))),
  )

  const showPartner = (cat === 'Все' || cat === 'Рестораны') && (!needle || 'love sushi суши пицца роллы wok лав суши'.includes(needle))

  return (
    <div className="pb-40">
      <ScreenHeader title="Доставка" sub="Еда и продукты за 30 минут" />
      <div className="px-5">
        <SearchBar value={q} onChange={setQ} placeholder="Блюдо, магазин или продукт" />
        <div className="mt-4">
          <Chips id="delivery" items={deliveryCats.map((c) => ({ id: c, label: c }))} value={cat} onChange={setCat} />
        </div>

        {loading ? (
          <div className="mt-5 space-y-4">
            {[0, 1, 2].map((i) => (
              <div key={i} className="glass overflow-hidden rounded-[28px]">
                <Skeleton className="h-[132px] rounded-none" />
                <div className="p-4">
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="mt-2 h-3 w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <motion.div key={cat + needle} variants={list} initial="hidden" animate="show" className="mt-5 space-y-4">
            {showPartner && (
              <motion.button variants={item} whileTap={{ scale: 0.97 }} onClick={() => setPartner(true)} className="relative w-full overflow-hidden rounded-[28px] border border-violet/40 p-5 text-left" style={{ background: 'linear-gradient(135deg, #3a1d8f, #10121b 75%)' }}>
                <span className="absolute -top-10 -right-8 size-40 rounded-full bg-rose-400/25 blur-3xl" />
                <span className="relative flex items-center gap-1.5 text-[11px] font-extrabold text-lime"><BadgeCheck className="size-4" /> Реальный сервис города · заказ у них</span>
                <p className="relative mt-3 text-[22px] font-extrabold tracking-[-0.02em]">{loveSushi.name}</p>
                <p className="relative text-[13px] text-white/55">{loveSushi.tags} · {loveSushi.address}</p>
                <span className="relative mt-4 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[12px] font-bold">Выбрать и позвонить <ExternalLink className="size-3.5" /></span>
              </motion.button>
            )}
            {shown.map((v) => (
              <BusinessCard key={v.id} id={v.id} name={v.name} tags={v.tags} rating={v.rating} hue={v.hue} time={v.time} fee={v.fee} promo={v.promo} onOpen={() => setOpen(v)} />
            ))}
            {!shown.length && (
              <motion.div variants={item} className="flex flex-col items-center py-14 text-center text-white/50">
                <SearchX className="size-10" strokeWidth={1.5} />
                <p className="mt-3 font-semibold">Ничего не нашли по запросу «{q}»</p>
              </motion.div>
            )}
          </motion.div>
        )}
      </div>

      <VenueSheet venue={open} onClose={() => setOpen(null)} />
      <PartnerSheet open={partner} onClose={() => setPartner(false)} />
    </div>
  )
}

export function CartBar() {
  const { cartCount, cartTotal, cartBump, openSheet } = useApp()
  return (
    <AnimatePresence>
      {cartCount > 0 && (
        <motion.div
          initial={{ y: 120 }}
          animate={{ y: 0 }}
          exit={{ y: 120 }}
          transition={{ type: 'spring', stiffness: 320, damping: 28 }}
          className="absolute inset-x-4 bottom-[max(env(safe-area-inset-bottom),16px)] z-30"
        >
          <motion.button
            key={cartBump}
            initial={{ scale: 1 }}
            animate={{ scale: [1, 1.035, 1] }}
            transition={{ duration: 0.35 }}
            onClick={() => openSheet('cart')}
            className="flex h-[62px] w-full items-center gap-3 rounded-[22px] bg-lime px-4 text-ink shadow-[0_16px_50px_-10px_rgba(183,255,114,.6)]"
          >
            <span className="relative grid size-10 place-items-center rounded-full bg-ink/10">
              <ShoppingBag className="size-5" />
              <motion.span
                key={cartCount}
                initial={{ scale: 0.2 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 600, damping: 14 }}
                className="absolute -top-1 -right-1 grid size-5 place-items-center rounded-full bg-ink text-[11px] font-extrabold text-lime"
              >
                {cartCount}
              </motion.span>
            </span>
            <span className="flex-1 text-left text-[16px] font-extrabold">Корзина</span>
            <span className="text-[16px] font-extrabold tabular-nums">{money(cartTotal)}</span>
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function VenueSheet({ venue, onClose }: { venue: Venue | null; onClose: () => void }) {
  const { cart, setQty, cartCount, openSheet } = useApp()
  return (
    <Modal open={!!venue} onClose={onClose} tall>
      {venue && (
        <div className="pb-24">
          <div className="relative -mx-6 h-40 overflow-hidden">
            <Artwork hue={venue.hue} seed={venue.id} className="absolute inset-0 size-full" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#141623] to-transparent" />
          </div>
          <h2 className="-mt-6 relative text-[26px] font-extrabold tracking-[-0.02em]">{venue.name}</h2>
          <p className="mt-1 flex items-center gap-3 text-[13px] text-white/55">
            <span className="flex items-center gap-1"><Star className="size-3.5 fill-lime text-lime" />{venue.rating}</span>
            <span className="flex items-center gap-1"><Clock className="size-3.5" />{venue.time} мин</span>
            <span>{venue.tags}</span>
          </p>
          <motion.div variants={list} initial="hidden" animate="show" className="mt-5 space-y-2.5">
            {venue.menu.map((m) => {
              const qty = cart.find((l) => l.itemId === m.id)?.qty ?? 0
              return (
                <motion.div key={m.id} variants={item} className="flex items-center gap-3 rounded-[22px] border border-white/[0.07] bg-white/[0.03] p-3">
                  <div className="relative size-16 shrink-0 overflow-hidden rounded-2xl">
                    <Artwork hue={venue.hue} seed={m.id} motif="rings" className="absolute inset-0 size-full" />
                  </div>
                  <div className="flex-1">
                    <p className="text-[15px] leading-tight font-bold">{m.name}</p>
                    <p className="mt-0.5 text-[12px] text-white/45">{m.desc}</p>
                    <p className="mt-1 text-[14px] font-extrabold">{money(m.price)}</p>
                  </div>
                  <Stepper qty={qty} onAdd={() => setQty(venue.id, m.id, 1)} onRemove={() => setQty(venue.id, m.id, -1)} />
                </motion.div>
              )
            })}
          </motion.div>
          <AnimatePresence>
            {cartCount > 0 && (
              <motion.button
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                onClick={() => { onClose(); openSheet('cart') }}
                className="mt-5 h-14 w-full rounded-[20px] bg-violet font-extrabold"
              >
                Перейти в корзину · {cartCount}
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      )}
    </Modal>
  )
}

/** Add button that morphs into a − qty + stepper, with a "+1" float on add. */
export function Stepper({ qty, onAdd, onRemove }: { qty: number; onAdd: () => void; onRemove: () => void }) {
  const [pops, setPops] = useState<number[]>([])
  const add = () => {
    onAdd()
    const id = Date.now()
    setPops((p) => [...p, id])
    setTimeout(() => setPops((p) => p.filter((x) => x !== id)), 700)
  }
  return (
    <div className="relative">
      <AnimatePresence>
        {pops.map((id) => (
          <motion.span key={id} initial={{ y: 0, opacity: 1 }} animate={{ y: -34, opacity: 0 }} transition={{ duration: 0.7 }} className="pointer-events-none absolute -top-2 right-3 text-[13px] font-extrabold text-lime">
            +1
          </motion.span>
        ))}
      </AnimatePresence>
      <motion.div layout transition={spring} className={`flex h-10 items-center overflow-hidden rounded-full ${qty ? 'bg-white/[0.08]' : 'bg-lime'}`}>
        {qty > 0 && (
          <>
            <motion.button whileTap={{ scale: 0.8 }} onClick={onRemove} aria-label="Убрать" className="grid size-10 place-items-center">
              <Minus className="size-4" />
            </motion.button>
            <motion.span key={qty} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="w-5 text-center text-[15px] font-extrabold tabular-nums">
              {qty}
            </motion.span>
          </>
        )}
        <motion.button whileTap={{ scale: 0.8 }} onClick={add} aria-label="Добавить" className={`grid size-10 place-items-center ${qty ? '' : 'text-ink'}`}>
          <Plus className="size-5" strokeWidth={2.5} />
        </motion.button>
      </motion.div>
    </div>
  )
}

/**
 * Real partner without an API: the user picks what they want, PULSE builds a short order note to copy,
 * then hands over to the partner's own phone line, site or app.
 */
function PartnerSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [picked, setPicked] = useState<string[]>([])
  const [note, setNote] = useState('')
  const text = [
    `Заказ в ${loveSushi.name}`,
    picked.length ? `Хочу: ${picked.join(', ')}` : '',
    note ? `Пожелания: ${note}` : '',
    'Адрес доставки: ',
  ].filter(Boolean).join('\n')
  return (
    <Modal open={open} onClose={onClose} title={loveSushi.name} tall>
      <div className="pb-6">
        <p className="text-[14px] leading-relaxed text-white/60">
          Отметьте, что хотите заказать. PULSE соберёт шпаргалку для звонка или чата, а цены и наличие уточните в меню на их сайте.
        </p>
        <p className="mt-5 mb-2.5 text-[15px] font-bold">Что хочется?</p>
        <div className="flex flex-wrap gap-2">
          {loveSushi.categories.map((c) => {
            const on = picked.includes(c)
            return (
              <motion.button
                key={c}
                whileTap={{ scale: 0.92 }}
                onClick={() => setPicked((p) => (on ? p.filter((x) => x !== c) : [...p, c]))}
                className={`h-10 rounded-full px-4 text-[13px] font-bold transition-colors duration-300 ${on ? 'bg-violet text-white' : 'bg-white/[0.06] text-white/70'}`}
              >
                {c}
              </motion.button>
            )
          })}
        </div>
        <label className="mt-5 block">
          <span className="mb-2 block text-[15px] font-bold">Пожелания</span>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={2}
            placeholder="Например: без лука, 2 пары палочек"
            className="w-full resize-none rounded-[20px] border border-white/10 bg-white/[0.04] p-4 text-[16px] outline-none placeholder:text-white/35 focus:border-violet/60"
          />
        </label>
        <div className="mt-4 rounded-[22px] border border-dashed border-white/15 p-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-[13px] font-bold text-white/50">Шпаргалка заказа</span>
            <CopyButton text={text} label="Копировать" done="Шпаргалка скопирована" />
          </div>
          <pre className="text-[13px] leading-relaxed whitespace-pre-wrap text-white/80 font-sans">{text}</pre>
        </div>
        <p className="mt-6 mb-2.5 text-[15px] font-bold">Заказать у них</p>
        <ExternalActions links={loveSushi.links} />
        <div className="mt-4"><PartnerNote /></div>
      </div>
    </Modal>
  )
}

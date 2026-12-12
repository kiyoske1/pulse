import { motion } from 'framer-motion'
import { CalendarDays, Clock, MapPin, Minus, Plus, Ticket, Users } from 'lucide-react'
import { useState } from 'react'
import { AnimatedButton } from '../components/AnimatedButton'
import { Artwork } from '../components/Artwork'
import { Chips } from '../components/Chips'
import { EventCard } from '../components/EventCard'
import { Modal } from '../components/Modal'
import { ScreenHeader } from '../components/ScreenHeader'
import { events, type CityEvent } from '../data/demo'
import { money, useApp } from '../lib/app'
import { list } from '../lib/motion'

type When = 'all' | CityEvent['when']
const whenChips: { id: When; label: string }[] = [
  { id: 'all', label: 'Все' },
  { id: 'today', label: 'Сегодня' },
  { id: 'weekend', label: 'Выходные' },
  { id: 'week', label: 'На неделе' },
]

export function Events() {
  const [when, setWhen] = useState<When>('all')
  const [open, setOpen] = useState<CityEvent | null>(null)
  const shown = events.filter((e) => when === 'all' || e.when === when)
  return (
    <div className="pb-16">
      <ScreenHeader title="Афиша" sub="Примеры событий: живая афиша появится, когда подключим базу" />
      <div className="px-5">
        <Chips id="events" items={whenChips} value={when} onChange={setWhen} />
        <motion.div key={when} variants={list} initial="hidden" animate="show" className="mt-5 space-y-4">
          {shown.map((e) => (
            <EventCard key={e.id} event={e} onOpen={() => setOpen(e)} />
          ))}
        </motion.div>
      </div>
      <EventSheet event={open} onClose={() => setOpen(null)} />
    </div>
  )
}

function EventSheet({ event: e, onClose }: { event: CityEvent | null; onClose: () => void }) {
  const { toast, spend } = useApp()
  const [n, setN] = useState(1)
  const [busy, setBusy] = useState(false)
  const unit = e ? Number(e.price.match(/\d+/)?.[0] ?? 0) : 0
  const free = e?.price.includes('свободный')
  return (
    <Modal open={!!e} onClose={onClose}>
      {e && (
        <div className="pb-4">
          <div className="relative -mx-6 -mt-2 h-48 overflow-hidden">
            <Artwork hue={e.hue} seed={e.id} className="absolute inset-0 size-full" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#141623] to-transparent" />
          </div>
          <span className="relative -mt-4 inline-block rounded-full bg-lime px-2.5 py-1 text-[11px] font-extrabold text-ink">{e.cat}</span>
          <h2 className="mt-3 text-[26px] leading-[1.1] font-extrabold tracking-[-0.02em]">{e.title}</h2>
          <p className="mt-2 text-[15px] leading-relaxed text-white/65">{e.about}</p>
          <div className="mt-4 grid grid-cols-2 gap-2 text-[13px]">
            {[
              { i: CalendarDays, t: `${e.day}, ${e.date}` },
              { i: Clock, t: e.time },
              { i: MapPin, t: e.place },
              { i: Users, t: `${e.going} идут` },
            ].map(({ i: I, t }) => (
              <span key={t} className="flex items-center gap-2 rounded-2xl bg-white/[0.05] px-3 py-3 font-semibold">
                <I className="size-4 shrink-0 text-violet-soft" />{t}
              </span>
            ))}
          </div>
          {!free && (
            <div className="mt-4 flex items-center justify-between rounded-[22px] border border-white/[0.08] px-4 py-3">
              <span className="text-[14px] font-semibold">Билеты</span>
              <div className="flex items-center gap-3">
                <motion.button whileTap={{ scale: 0.8 }} onClick={() => setN((x) => Math.max(1, x - 1))} aria-label="Меньше" className="grid size-9 place-items-center rounded-full bg-white/[0.08]"><Minus className="size-4" /></motion.button>
                <span className="w-4 text-center font-extrabold">{n}</span>
                <motion.button whileTap={{ scale: 0.8 }} onClick={() => setN((x) => Math.min(8, x + 1))} aria-label="Больше" className="grid size-9 place-items-center rounded-full bg-white/[0.08]"><Plus className="size-4" /></motion.button>
              </div>
            </div>
          )}
          <AnimatedButton
            full
            className="mt-5"
            loading={busy}
            icon={<Ticket className="size-5" />}
            onClick={() => {
              setBusy(true)
              setTimeout(() => {
                setBusy(false)
                if (!free) spend(unit * n)
                toast(free ? 'Добавлено в календарь' : `Билеты куплены · ${money(unit * n)}`)
                setN(1)
                onClose()
              }, 1100)
            }}
          >
            {free ? 'Я пойду' : `Купить · ${money(unit * n)}`}
          </AnimatedButton>
        </div>
      )}
    </Modal>
  )
}

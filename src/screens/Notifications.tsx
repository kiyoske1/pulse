import { motion } from 'framer-motion'
import { CalendarDays, Car, CheckCheck, CreditCard, ShoppingBag, Sparkles } from 'lucide-react'
import { hues, type Notice } from '../data/demo'
import { useApp } from '../lib/app'
import { item, list, press } from '../lib/motion'

const meta: Record<Notice['kind'], { i: typeof Car; hue: keyof typeof hues }> = {
  taxi: { i: Car, hue: 'violet' },
  delivery: { i: ShoppingBag, hue: 'lime' },
  event: { i: CalendarDays, hue: 'rose' },
  pay: { i: CreditCard, hue: 'sky' },
  promo: { i: Sparkles, hue: 'amber' },
}

export function Notifications() {
  const { notices, unread, readAll, readOne, go } = useApp()
  const groups = ['Сегодня', 'Вчера'] as const
  const target: Record<Notice['kind'], () => void> = {
    taxi: () => go('taxi'),
    delivery: () => go('delivery'),
    event: () => go('events'),
    pay: () => go('profile'),
    promo: () => go('taxi'),
  }

  return (
    <motion.div variants={list} initial="hidden" animate="show" className="px-5 pt-3 pb-36">
      <motion.header variants={item} className="flex items-end justify-between pt-12">
        <div>
          <h1 className="text-[34px] leading-none font-extrabold tracking-[-0.03em]">Уведомления</h1>
          <p className="mt-2 text-[14px] text-white/50">{unread ? `${unread} новых` : 'Всё прочитано'}</p>
        </div>
        <motion.button whileTap={press} disabled={!unread} onClick={readAll} className="flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-white/[0.07] px-3.5 text-[13px] font-bold text-violet-soft transition-opacity disabled:opacity-40">
          <CheckCheck className="size-4" /> Прочитать
        </motion.button>
      </motion.header>

      {groups.map((g) => (
        <section key={g}>
          <motion.h2 variants={item} className="mt-7 mb-3 text-[13px] font-bold text-white/40">{g}</motion.h2>
          <div className="space-y-2.5">
            {notices.filter((n) => n.group === g).map((n) => {
              const m = meta[n.kind]
              const h = hues[m.hue]
              return (
                <motion.button
                  key={n.id}
                  variants={item}
                  whileTap={press}
                  onClick={() => { readOne(n.id); target[n.kind]() }}
                  className={`relative flex w-full items-start gap-3 overflow-hidden rounded-[24px] p-4 text-left transition-colors duration-500 ${n.unread ? 'glass-strong' : 'bg-white/[0.025]'}`}
                >
                  {n.unread && <span className="absolute top-0 bottom-0 left-0 w-[3px] bg-lime shadow-[0_0_12px_#B7FF72]" />}
                  <span className="grid size-11 shrink-0 place-items-center rounded-2xl" style={{ background: `linear-gradient(140deg, ${h.from}33, ${h.to}66)` }}>
                    <m.i className="size-5" style={{ color: h.text }} />
                  </span>
                  <span className="flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className={`text-[15px] font-bold ${n.unread ? '' : 'text-white/70'}`}>{n.title}</span>
                      <span className="shrink-0 text-[12px] text-white/35">{n.time}</span>
                    </span>
                    <span className="mt-0.5 block text-[13px] leading-snug text-white/50">{n.text}</span>
                  </span>
                </motion.button>
              )
            })}
          </div>
        </section>
      ))}
    </motion.div>
  )
}

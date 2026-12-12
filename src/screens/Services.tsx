import { motion } from 'framer-motion'
import { BadgeCheck, Brush, Droplet, Hammer, KeyRound, Refrigerator, Sparkles, Star, Zap } from 'lucide-react'
import { useState } from 'react'
import { AnimatedButton } from '../components/AnimatedButton'
import { Avatar } from '../components/Avatar'
import { Modal } from '../components/Modal'
import { ScreenHeader } from '../components/ScreenHeader'
import { hues, pros, serviceCats, type Pro } from '../data/demo'
import { useApp } from '../lib/app'
import { useAuth } from '../lib/auth'
import { supabase } from '../lib/supabase'
import { item, list, press, spring } from '../lib/motion'

type Cat = (typeof serviceCats)[number]['id']
const icons: Record<Cat, typeof Zap> = { electric: Zap, plumber: Droplet, repair: Hammer, cleaning: Sparkles, appliance: Refrigerator, locks: KeyRound }
const catHue = { electric: 'amber', plumber: 'sky', repair: 'violet', cleaning: 'lime', appliance: 'teal', locks: 'rose' } as const
const slots = ['Сегодня 18:00', 'Сегодня 20:00', 'Завтра 09:00', 'Завтра 12:00', 'Завтра 15:00']

export function Services() {
  const [cat, setCat] = useState<Cat | null>(null)
  const [open, setOpen] = useState<Pro | null>(null)
  const shown = pros.filter((p) => !cat || p.cat === cat)

  return (
    <div className="pb-16">
      <ScreenHeader title="Услуги" sub="Проверенные мастера рядом с вами" />
      <div className="px-5">
        <motion.div variants={list} initial="hidden" animate="show" className="grid grid-cols-3 gap-2.5">
          {serviceCats.map((c) => {
            const I = icons[c.id]
            const h = hues[catHue[c.id]]
            const active = cat === c.id
            return (
              <motion.button
                key={c.id}
                variants={item}
                whileTap={press}
                transition={spring}
                onClick={() => setCat(active ? null : c.id)}
                className={`relative flex flex-col items-start gap-6 overflow-hidden rounded-[24px] p-3.5 text-left transition-colors duration-300 ${active ? 'bg-white/[0.12] ring-1 ring-white/30' : 'glass'}`}
              >
                <span className="absolute -top-6 -right-6 size-16 rounded-full blur-xl transition-opacity duration-300" style={{ background: h.glow, opacity: active ? 1 : 0.5 }} />
                <I className="relative size-6" style={{ color: h.text }} strokeWidth={1.8} />
                <span className="relative text-[13px] font-bold">{c.label}</span>
              </motion.button>
            )
          })}
        </motion.div>

        <div className="mt-8 mb-3 flex items-end justify-between">
          <h2 className="text-[20px] font-extrabold">{cat ? serviceCats.find((c) => c.id === cat)?.label : 'Лучшие мастера'}</h2>
          <span className="text-[13px] font-semibold text-white/45">{shown.length} специалистов</span>
        </div>
        <motion.div key={cat ?? 'all'} variants={list} initial="hidden" animate="show" className="space-y-3">
          {shown.map((p) => (
            <motion.button
              key={p.id}
              variants={item}
              whileTap={press}
              transition={spring}
              onClick={() => setOpen(p)}
              className="glass flex w-full items-center gap-3.5 rounded-[26px] p-4 text-left"
            >
              <div className="relative">
                <Avatar initials={p.initials} hue={p.hue} size={56} />
                {p.online && <span className="absolute right-0 bottom-0 size-3.5 rounded-full border-2 border-[#151722] bg-lime" />}
              </div>
              <div className="flex-1">
                <p className="flex items-center gap-1 text-[15px] font-extrabold">
                  <span className="truncate">{p.name}</span>
                  <BadgeCheck className="size-4 shrink-0 text-violet-soft" />
                </p>
                <p className="truncate text-[12px] text-white/50">{p.title}</p>
                <p className="mt-1.5 flex items-center gap-2 text-[12px] font-semibold">
                  <span className="flex items-center gap-1"><Star className="size-3.5 fill-lime text-lime" />{p.rating}</span>
                  <span className="text-white/40">{p.reviews} отзывов</span>
                </p>
              </div>
              <span className="shrink-0 text-right text-[13px] font-extrabold">{p.price}</span>
            </motion.button>
          ))}
        </motion.div>
      </div>
      <ProSheet pro={open} onClose={() => setOpen(null)} />
    </div>
  )
}

function ProSheet({ pro, onClose }: { pro: Pro | null; onClose: () => void }) {
  const { toast, favorites, toggleFav, go } = useApp()
  const { session, profile } = useAuth()
  const [slot, setSlot] = useState(slots[0])
  const [busy, setBusy] = useState(false)
  const [address, setAddress] = useState('')
  const [phone, setPhone] = useState('')
  const [comment, setComment] = useState('')
  const field = 'w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-[16px] outline-none placeholder:text-white/35 focus:border-violet/60'

  const submit = async () => {
    if (!pro) return
    if (!supabase) {
      setBusy(true)
      setTimeout(() => {
        setBusy(false)
        toast(`Мастер записан: ${slot.toLowerCase()} (демо)`)
        onClose()
      }, 900)
      return
    }
    if (!session) {
      toast('Войдите в профиле, чтобы отправить заявку', 'info')
      onClose()
      go('profile')
      return
    }
    if (!address.trim()) return toast('Укажите адрес', 'info')
    setBusy(true)
    const { error } = await supabase.from('service_requests').insert({
      pro_id: pro.id,
      pro_name: pro.name,
      slot,
      address: address.trim(),
      phone: (phone || profile?.phone || '').trim() || null,
      comment: comment.trim() || null,
    })
    setBusy(false)
    if (error) return toast(`Не отправилось: ${error.message}`, 'info')
    toast('Заявка отправлена, статус в профиле')
    setComment('')
    onClose()
  }
  return (
    <Modal open={!!pro} onClose={onClose} title="Мастер">
      {pro && (
        <div className="pb-4">
          <div className="flex items-center gap-4">
            <Avatar initials={pro.initials} hue={pro.hue} size={72} ring />
            <div>
              <p className="text-[20px] leading-tight font-extrabold">{pro.name}</p>
              <p className="text-[13px] text-white/55">{pro.title}</p>
            </div>
          </div>
          <div className="mt-5 grid grid-cols-3 gap-2 text-center">
            {[
              { v: pro.rating, l: 'рейтинг' },
              { v: pro.reviews, l: 'отзывов' },
              { v: `${pro.years} лет`, l: 'опыт' },
            ].map((s) => (
              <div key={s.l} className="rounded-2xl bg-white/[0.05] py-3">
                <p className="text-[18px] font-extrabold">{s.v}</p>
                <p className="text-[11px] font-semibold text-white/45">{s.l}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 rounded-[22px] border border-white/[0.08] p-4">
            <p className="flex items-center gap-1 text-[13px] font-semibold">
              {[0, 1, 2, 3, 4].map((i) => <Star key={i} className="size-3.5 fill-lime text-lime" />)}
              <span className="ml-1 text-white/45">Ирина, вчера</span>
            </p>
            <p className="mt-2 text-[14px] leading-relaxed text-white/70">Приехал точно ко времени, всё объяснил и убрал за собой. Цена совпала с оценкой в приложении.</p>
          </div>
          <p className="mt-5 mb-2.5 text-[15px] font-bold">Когда удобно?</p>
          <div className="no-scrollbar -mx-6 flex gap-2 overflow-x-auto px-6">
            {slots.map((s) => (
              <motion.button
                key={s}
                whileTap={press}
                onClick={() => setSlot(s)}
                className={`h-11 shrink-0 rounded-2xl px-4 text-[13px] font-bold transition-colors duration-300 ${s === slot ? 'bg-violet text-white' : 'bg-white/[0.06] text-white/70'}`}
              >
                {s}
              </motion.button>
            ))}
          </div>
          {supabase && session && (
            <div className="mt-5 space-y-2.5">
              <input className={field} placeholder="Адрес" value={address} onChange={(e) => setAddress(e.target.value)} aria-label="Адрес" />
              <input className={field} placeholder={profile?.phone || 'Телефон для связи'} inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} aria-label="Телефон" />
              <input className={field} placeholder="Что случилось? (необязательно)" value={comment} onChange={(e) => setComment(e.target.value)} aria-label="Комментарий" />
            </div>
          )}
          <div className="mt-5 flex gap-2">
            <AnimatedButton variant="ghost" onClick={() => toggleFav(pro.id)} aria-label="Избранное">
              {favorites.includes(pro.id) ? 'В избранном' : 'Сохранить'}
            </AnimatedButton>
            <AnimatedButton
              full
              loading={busy}
              onClick={submit}
              icon={<Brush className="size-5" />}
            >
              Вызвать · {pro.price}
            </AnimatedButton>
          </div>
        </div>
      )}
    </Modal>
  )
}

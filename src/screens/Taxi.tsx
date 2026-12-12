import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpDown, Briefcase, Bus, Car, CarFront, Clock, Home as HomeIcon, MapPin, MessageCircle, Phone, Shield, Star, Users, Wallet } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { AnimatedButton } from '../components/AnimatedButton'
import { Avatar } from '../components/Avatar'
import { CopyButton, ExternalActions, PartnerNote } from '../components/ExternalActions'
import { ScreenHeader } from '../components/ScreenHeader'
import { Chips } from '../components/Chips'
import { taxiServices } from '../data/partners'
import { carClasses, driver, quickAddresses } from '../data/demo'
import { money, useApp } from '../lib/app'
import { item, list, press, spring } from '../lib/motion'

type Stage = 'form' | 'searching' | 'found'
const classIcon = { eco: Car, comfort: CarFront, business: Briefcase, van: Bus }
const quickIcon = [HomeIcon, Briefcase, MapPin, MapPin, MapPin]

export function Taxi() {
  const { toast, spend, back } = useApp()
  const [from, setFrom] = useState('ул. Юности, 18/2')
  const [to, setTo] = useState('')
  const [cls, setCls] = useState<(typeof carClasses)[number]['id']>('comfort')
  const [stage, setStage] = useState<Stage>('form')
  const [mode, setMode] = useState<'city' | 'demo'>('city')
  const [eta, setEta] = useState(4)

  const km = useMemo(() => (to ? 2.2 + ([...to].reduce((a, c) => a + c.charCodeAt(0), 0) % 50) / 10 : 0), [to])
  const price = (c: (typeof carClasses)[number]) => Math.round(c.base + c.perKm * km)
  const chosen = carClasses.find((c) => c.id === cls)!

  useEffect(() => {
    if (stage !== 'searching') return
    const t = setTimeout(() => {
      setEta(chosen.eta)
      setStage('found')
    }, 2600)
    return () => clearTimeout(t)
  }, [stage, chosen.eta])

  useEffect(() => {
    if (stage !== 'found') return
    const t = setInterval(() => setEta((e) => Math.max(1, e - 1)), 4000)
    return () => clearInterval(t)
  }, [stage, chosen.eta])

  return (
    <div className="relative min-h-full pb-10">
      {/* atmospheric route preview */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[300px] overflow-hidden">
        <svg viewBox="0 0 400 300" className="absolute inset-0 size-full opacity-70" preserveAspectRatio="xMidYMid slice" aria-hidden>
          <g stroke="#232842" strokeWidth="2">
            {[40, 100, 160, 220].map((y) => <line key={y} x1="0" y1={y} x2="400" y2={y + 20} />)}
            {[60, 150, 240, 330].map((x) => <line key={x} x1={x} y1="0" x2={x - 30} y2="300" />)}
          </g>
          {to && (
            <motion.path
              d="M70 250 C 140 240, 150 140, 230 130 S 330 60, 350 40"
              fill="none"
              stroke="#B7FF72"
              strokeWidth="3"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.1, ease: 'easeInOut' }}
            />
          )}
          <circle cx="70" cy="250" r="7" fill="#8957FF" />
          {to && <circle cx="350" cy="40" r="7" fill="#B7FF72" />}
        </svg>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-ink/40 to-ink" />
      </div>

      <div className="relative">
        <ScreenHeader title="Такси" sub={mode === 'demo' && to ? `${km.toFixed(1)} км · около ${Math.round(km * 2.6 + 4)} мин в пути` : 'Куда поедем?'} />

        <AnimatePresence mode="wait">
          {stage === 'form' && (
            <motion.div key="form" variants={list} initial="hidden" animate="show" exit={{ opacity: 0, y: 20 }} className="px-5">
              <motion.div variants={item} className="mb-4">
                <Chips id="taxi-mode" items={[{ id: 'city', label: 'Службы города' }, { id: 'demo', label: 'Заказ в PULSE · демо' }]} value={mode} onChange={setMode} />
              </motion.div>
              {/* From / To */}
              <motion.div variants={item} className="glass-strong relative rounded-[28px] p-2">
                <div className="absolute top-[34px] bottom-[34px] left-[27px] w-px border-l border-dashed border-white/25" />
                <label className="flex h-14 items-center gap-3 rounded-[20px] px-3">
                  <span className="grid size-[14px] place-items-center rounded-full bg-violet ring-4 ring-violet/25" />
                  <input value={from} onChange={(e) => setFrom(e.target.value)} aria-label="Откуда" placeholder="Откуда" className="flex-1 bg-transparent font-semibold outline-none placeholder:text-white/40" />
                </label>
                <div className="mx-3 h-px bg-white/[0.07]" />
                <label className="flex h-14 items-center gap-3 rounded-[20px] px-3">
                  <span className="size-[14px] rounded-[4px] bg-lime ring-4 ring-lime/20" />
                  <input value={to} onChange={(e) => setTo(e.target.value)} aria-label="Куда" placeholder="Куда едем?" className="flex-1 bg-transparent font-semibold outline-none placeholder:text-white/40" />
                </label>
                <motion.button
                  whileTap={{ rotate: 180, scale: 0.9 }}
                  onClick={() => { setFrom(to); setTo(from) }}
                  aria-label="Поменять местами"
                  className="absolute top-1/2 right-4 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/[0.08]"
                >
                  <ArrowUpDown className="size-[18px]" />
                </motion.button>
              </motion.div>

              {/* Quick addresses */}
              <motion.div variants={item} className="no-scrollbar -mx-5 mt-3 flex gap-2 overflow-x-auto px-5">
                {quickAddresses.map((a, i) => {
                  const I = quickIcon[i]
                  const active = to === a.sub
                  return (
                    <motion.button
                      key={a.title}
                      whileTap={press}
                      onClick={() => setTo(a.sub)}
                      className={`flex shrink-0 items-center gap-2 rounded-2xl border px-3 py-2.5 text-left transition-colors duration-300 ${active ? 'border-lime/60 bg-lime/10' : 'border-white/10 bg-white/[0.04]'}`}
                    >
                      <I className={`size-4 ${active ? 'text-lime' : 'text-white/60'}`} />
                      <span>
                        <span className="block text-[13px] font-bold">{a.title}</span>
                        <span className="block text-[11px] text-white/45">{a.sub}</span>
                      </span>
                    </motion.button>
                  )
                })}
              </motion.div>

              {mode === 'city' && (
                <motion.div variants={list} initial="hidden" animate="show" className="mt-7">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <h2 className="text-[19px] font-extrabold">Позвонить в такси</h2>
                    <CopyButton text={`Откуда: ${from}${to ? `\nКуда: ${to}` : ''}`} label="Маршрут" done="Маршрут скопирован, можно вставить в чат службы" />
                  </div>
                  <div className="space-y-2.5">
                    {taxiServices.map((t) => (
                      <motion.div key={t.id} variants={item} className={`rounded-[24px] p-4 ${t.featured ? 'glass-strong border-violet/40' : 'glass'}`}>
                        <div className="mb-3 flex items-center gap-3">
                          <span className={`grid size-11 place-items-center rounded-2xl ${t.featured ? 'bg-violet' : 'bg-white/[0.07]'}`}><Car className="size-5" /></span>
                          <div className="flex-1">
                            <p className="text-[16px] font-extrabold">{t.name}</p>
                            <p className="text-[12px] text-white/50">{t.note ?? t.phone}</p>
                          </div>
                        </div>
                        <ExternalActions links={t.links} />
                      </motion.div>
                    ))}
                  </div>
                  <div className="mt-4"><PartnerNote /></div>
                </motion.div>
              )}

              {mode === 'demo' && (<>
              {/* Classes */}
              <motion.h2 variants={item} className="mt-7 mb-3 text-[19px] font-extrabold">Класс автомобиля</motion.h2>
              <motion.div variants={item} className="grid grid-cols-2 gap-2.5">
                {carClasses.map((c) => {
                  const I = classIcon[c.id]
                  const active = c.id === cls
                  return (
                    <motion.button
                      key={c.id}
                      whileTap={press}
                      transition={spring}
                      onClick={() => setCls(c.id)}
                      className={`relative overflow-hidden rounded-[24px] p-4 text-left transition-[background-color,border-color] duration-300 ${active ? 'border border-violet/70 bg-violet/15' : 'glass'}`}
                    >
                      {active && <motion.span layoutId="cls-glow" className="absolute -top-10 -right-10 size-28 rounded-full bg-violet/50 blur-2xl" />}
                      <div className="relative flex items-center justify-between">
                        <I className={`size-7 ${active ? 'text-lime' : 'text-white/70'}`} strokeWidth={1.6} />
                        <span className="flex items-center gap-1 text-[11px] font-bold text-white/50"><Clock className="size-3" />{c.eta} мин</span>
                      </div>
                      <p className="relative mt-4 text-[15px] font-extrabold">{c.name}</p>
                      <p className="relative text-[11px] text-white/45">{c.note}</p>
                      <p className="relative mt-2 text-[17px] font-extrabold tabular-nums">
                        {to ? <AnimatedNumber value={price(c)} /> : <span className="text-white/40">от {c.base}</span>} <span className="text-[12px] font-bold text-white/50">руб.</span>
                      </p>
                    </motion.button>
                  )
                })}
              </motion.div>

              <motion.div variants={item} className="mt-4 flex items-center justify-between rounded-[22px] border border-white/[0.07] bg-white/[0.03] px-4 py-3.5">
                <span className="flex items-center gap-2.5 text-[14px] font-semibold"><Wallet className="size-5 text-violet-soft" />Баланс PULSE</span>
                <span className="flex items-center gap-1.5 text-[12px] font-bold text-lime"><Shield className="size-4" />Безопасная поездка</span>
              </motion.div>

              <motion.div variants={item} className="mt-5">
                <AnimatedButton
                  full
                  disabled={!to || !from}
                  onClick={() => setStage('searching')}
                  className="h-[60px] text-[16px]"
                >
                  {to ? `Заказать ${chosen.name} · ${money(price(chosen))}` : 'Укажите, куда ехать'}
                </AnimatedButton>
              </motion.div>
              </>)}
            </motion.div>
          )}

          {stage === 'searching' && (
            <motion.div key="search" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={spring} className="flex flex-col items-center px-5 pt-10">
              <div className="relative grid size-56 place-items-center">
                {[0, 1, 2].map((i) => (
                  <motion.span
                    key={i}
                    className="absolute inset-0 rounded-full border border-violet/60"
                    initial={{ scale: 0.3, opacity: 0.9 }}
                    animate={{ scale: 1.1, opacity: 0 }}
                    transition={{ duration: 2.2, repeat: Infinity, delay: i * 0.7, ease: 'easeOut' }}
                  />
                ))}
                <motion.span
                  className="absolute inset-6 rounded-full bg-[conic-gradient(from_0deg,transparent_70%,rgba(183,255,114,.5))]"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: 'linear' }}
                />
                <span className="relative grid size-20 place-items-center rounded-full bg-violet shadow-[0_0_60px_rgba(137,87,255,.8)]">
                  <Car className="size-9" />
                </span>
              </div>
              <p className="mt-6 text-[22px] font-extrabold">Ищем водителя</p>
              <p className="mt-1 text-[14px] text-white/50">{chosen.name} · {money(price(chosen))}</p>
              <AnimatedButton variant="ghost" className="mt-8" onClick={() => setStage('form')}>Отменить поиск</AnimatedButton>
            </motion.div>
          )}

          {stage === 'found' && (
            <motion.div key="found" variants={list} initial="hidden" animate="show" exit={{ opacity: 0 }} className="px-5">
              <motion.div variants={item} className="glass-strong relative overflow-hidden rounded-[30px] p-5">
                <div className="absolute -top-16 -right-10 size-44 rounded-full bg-lime/25 blur-3xl" />
                <p className="relative text-[13px] font-bold text-lime">Водитель в пути</p>
                <p className="relative mt-1 text-[40px] leading-none font-extrabold tracking-[-0.03em]">
                  <AnimatedNumber value={eta} /> мин
                </p>
                <div className="relative mt-4 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <motion.span className="block h-full rounded-full bg-gradient-to-r from-violet to-lime" initial={{ width: '8%' }} animate={{ width: `${100 - (eta / chosen.eta) * 85}%` }} transition={spring} />
                </div>
              </motion.div>
              <motion.div variants={item} className="glass mt-3 flex items-center gap-3 rounded-[26px] p-4">
                <Avatar initials="В" hue="sky" size={52} />
                <div className="flex-1">
                  <p className="text-[16px] font-extrabold">{driver.name}</p>
                  <p className="flex items-center gap-1 text-[12px] text-white/55"><Star className="size-3.5 fill-lime text-lime" />{driver.rating} · {driver.trips} поездок</p>
                  <p className="mt-0.5 text-[12px] text-white/55">{driver.car}</p>
                </div>
                <span className="rounded-xl bg-white px-2.5 py-1.5 text-[14px] font-extrabold text-ink">{driver.plate}</span>
              </motion.div>
              <motion.div variants={item} className="mt-3 grid grid-cols-3 gap-2">
                {[
                  { i: Phone, l: 'Позвонить', f: () => toast('Звонок водителю (демо)', 'info') },
                  { i: MessageCircle, l: 'Чат', f: () => toast('Сообщение отправлено: «Выхожу»') },
                  { i: Users, l: 'Поделиться', f: () => toast('Ссылка на поездку скопирована') },
                ].map(({ i: I, l, f }) => (
                  <motion.button key={l} whileTap={press} onClick={f} className="glass flex flex-col items-center gap-1.5 rounded-[22px] py-3.5 text-[12px] font-bold">
                    <I className="size-5 text-violet-soft" />{l}
                  </motion.button>
                ))}
              </motion.div>
              <motion.div variants={item} className="mt-3 rounded-[22px] border border-white/[0.07] p-4 text-[14px]">
                <p className="flex items-center gap-2"><span className="size-2.5 rounded-full bg-violet" />{from}</p>
                <p className="mt-2 flex items-center gap-2"><span className="size-2.5 rounded-sm bg-lime" />{to}</p>
              </motion.div>
              <motion.div variants={item} className="mt-5 flex gap-2">
                <AnimatedButton variant="ghost" onClick={() => { setStage('form'); toast('Поездка отменена', 'info') }}>Отменить</AnimatedButton>
                <AnimatedButton full onClick={() => { spend(price(chosen)); toast(`Поездка оплачена · ${money(price(chosen))}`); back() }}>
                  Завершить поездку
                </AnimatedButton>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

/** Number that rolls when its value changes. */
export function AnimatedNumber({ value }: { value: number }) {
  return (
    <span className="relative inline-flex overflow-hidden align-bottom">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={value} initial={{ y: '70%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: '-70%', opacity: 0 }} transition={spring}>
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

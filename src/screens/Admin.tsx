import { AnimatePresence, motion } from 'framer-motion'
import { Eye, EyeOff, ImagePlus, Loader2, Trash2 } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { AnimatedButton } from '../components/AnimatedButton'
import { Chips } from '../components/Chips'
import { ScreenHeader } from '../components/ScreenHeader'
import { useApp } from '../lib/app'
import { useAuth } from '../lib/auth'
import type { EventRow } from '../lib/events'
import { item, list } from '../lib/motion'
import { supabase } from '../lib/supabase'

type Request = { id: string; pro_name: string; slot: string; address: string; phone: string | null; comment: string | null; status: string; created_at: string }

const categories = ['Концерт', 'Театр', 'Кино', 'Выставка', 'Спорт', 'Ярмарка', 'Детям', 'Вечеринка', 'Лекция', 'Событие']
export const statusLabel: Record<string, string> = { new: 'Новая', accepted: 'Принята', done: 'Выполнена', cancelled: 'Отменена' }

const field = 'w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-[16px] outline-none placeholder:text-white/35 focus:border-violet/60'

/** Admin panel: publish city events (with a photo) and handle service requests. Only for profiles with is_admin. */
export function Admin() {
  const { profile } = useAuth()
  const [tab, setTab] = useState<'events' | 'requests'>('events')

  if (!supabase || !profile?.is_admin) {
    return (
      <div>
        <ScreenHeader title="Админка" />
        <p className="px-5 text-[15px] text-white/55">Доступ только для администраторов. Как назначить администратора, написано в README проекта.</p>
      </div>
    )
  }

  return (
    <div className="pb-16">
      <ScreenHeader title="Админка" sub="Афиша и заявки PULSE" />
      <div className="px-5">
        <Chips id="admin" items={[{ id: 'events', label: 'События' }, { id: 'requests', label: 'Заявки' }]} value={tab} onChange={setTab} />
        <div className="mt-5">{tab === 'events' ? <EventsAdmin /> : <RequestsAdmin />}</div>
      </div>
    </div>
  )
}

function EventsAdmin() {
  const { toast } = useApp()
  const [rows, setRows] = useState<EventRow[]>([])
  const [busy, setBusy] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [f, setF] = useState({ title: '', category: 'Концерт', starts_at: '', place: '', address: '', price: '', about: '', link: '' })

  const load = useCallback(() => {
    supabase!
      .from('events')
      .select('*')
      .order('starts_at', { ascending: false })
      .limit(100)
      .then(({ data }) => setRows((data as EventRow[]) ?? []))
  }, [])
  useEffect(load, [load])

  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((x) => ({ ...x, [k]: e.target.value }))

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!f.title || !f.starts_at || !f.place) return toast('Заполните название, дату и место', 'info')
    setBusy(true)
    let image_url: string | null = null
    if (file) {
      const path = `${crypto.randomUUID()}.${file.name.split('.').pop() || 'jpg'}`
      const up = await supabase!.storage.from('event-images').upload(path, file, { contentType: file.type })
      if (up.error) {
        setBusy(false)
        return toast(`Фото не загрузилось: ${up.error.message}`, 'info')
      }
      image_url = supabase!.storage.from('event-images').getPublicUrl(path).data.publicUrl
    }
    const { error } = await supabase!.from('events').insert({
      title: f.title.trim(),
      category: f.category,
      starts_at: new Date(f.starts_at).toISOString(),
      place: f.place.trim(),
      address: f.address.trim() || null,
      price: f.price.trim() || null,
      about: f.about.trim() || null,
      link: f.link.trim() || null,
      image_url,
    })
    setBusy(false)
    if (error) return toast(`Ошибка: ${error.message}`, 'info')
    toast('Событие опубликовано')
    setF({ title: '', category: f.category, starts_at: '', place: '', address: '', price: '', about: '', link: '' })
    setFile(null)
    load()
  }

  const togglePublished = async (r: EventRow) => {
    await supabase!.from('events').update({ published: !r.published }).eq('id', r.id)
    load()
  }
  const remove = async (r: EventRow) => {
    await supabase!.from('events').delete().eq('id', r.id)
    toast('Событие удалено', 'info')
    load()
  }

  return (
    <>
      <form onSubmit={submit} className="glass space-y-3 rounded-[28px] p-4">
        <p className="text-[17px] font-extrabold">Новое событие</p>
        <input className={field} placeholder="Название" value={f.title} onChange={set('title')} aria-label="Название" />
        <select className={field} value={f.category} onChange={set('category')} aria-label="Категория">
          {categories.map((c) => <option key={c} className="bg-graphite">{c}</option>)}
        </select>
        <input className={field} type="datetime-local" value={f.starts_at} onChange={set('starts_at')} aria-label="Дата и время" />
        <input className={field} placeholder="Место, например «Драмтеатр»" value={f.place} onChange={set('place')} aria-label="Место" />
        <input className={field} placeholder="Адрес (необязательно)" value={f.address} onChange={set('address')} aria-label="Адрес" />
        <input className={field} placeholder="Цена, например «от 80 руб.»" value={f.price} onChange={set('price')} aria-label="Цена" />
        <input className={field} placeholder="Ссылка на билеты (необязательно)" value={f.link} onChange={set('link')} aria-label="Ссылка" />
        <textarea className={`${field} resize-none`} rows={3} placeholder="Описание" value={f.about} onChange={set('about')} aria-label="Описание" />
        <label className="flex h-12 cursor-pointer items-center gap-2 rounded-2xl border border-dashed border-white/15 px-4 text-[14px] font-semibold text-white/70">
          <ImagePlus className="size-5" />
          <span className="flex-1 truncate">{file ? file.name : 'Фото события'}</span>
          <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        </label>
        <AnimatedButton full loading={busy} type="submit">Опубликовать</AnimatedButton>
      </form>

      <p className="mt-7 mb-3 text-[15px] font-bold">Все события · {rows.length}</p>
      <motion.div variants={list} initial="hidden" animate="show" className="space-y-2">
        {rows.map((r) => (
          <motion.div key={r.id} variants={item} className={`flex items-center gap-3 rounded-[20px] p-3 ${r.published ? 'bg-white/[0.04]' : 'bg-white/[0.02] opacity-60'}`}>
            {r.image_url ? <img src={r.image_url} alt="" className="size-12 rounded-xl object-cover" /> : <span className="size-12 rounded-xl bg-violet/30" />}
            <span className="flex-1">
              <span className="block truncate text-[14px] font-bold">{r.title}</span>
              <span className="block text-[12px] text-white/45">
                {new Date(r.starts_at).toLocaleString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })} · {r.place}
              </span>
            </span>
            <button onClick={() => togglePublished(r)} aria-label={r.published ? 'Скрыть' : 'Показать'} className="grid size-10 place-items-center rounded-full bg-white/[0.06]">
              {r.published ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
            </button>
            <ConfirmDelete onConfirm={() => remove(r)} />
          </motion.div>
        ))}
      </motion.div>
    </>
  )
}

function ConfirmDelete({ onConfirm }: { onConfirm: () => void }) {
  const [ask, setAsk] = useState(false)
  return (
    <AnimatePresence mode="wait" initial={false}>
      {ask ? (
        <motion.button key="y" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} onClick={onConfirm} onBlur={() => setAsk(false)} autoFocus className="h-10 rounded-full bg-[#ff5c7a] px-3 text-[12px] font-bold">
          Удалить?
        </motion.button>
      ) : (
        <motion.button key="n" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setAsk(true)} aria-label="Удалить" className="grid size-10 place-items-center rounded-full bg-white/[0.06]">
          <Trash2 className="size-4" />
        </motion.button>
      )}
    </AnimatePresence>
  )
}

function RequestsAdmin() {
  const [rows, setRows] = useState<Request[] | null>(null)
  const load = useCallback(() => {
    supabase!
      .from('service_requests')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(200)
      .then(({ data }) => setRows((data as Request[]) ?? []))
  }, [])
  useEffect(load, [load])

  const setStatus = async (id: string, status: string) => {
    await supabase!.from('service_requests').update({ status }).eq('id', id)
    load()
  }

  if (!rows) return <Loader2 className="mx-auto size-6 animate-spin text-white/50" />
  if (!rows.length) return <p className="py-10 text-center text-[14px] text-white/45">Заявок пока нет.</p>
  return (
    <div className="space-y-2.5">
      {rows.map((r) => (
        <div key={r.id} className="glass rounded-[22px] p-4">
          <div className="flex items-start justify-between gap-2">
            <p className="text-[15px] font-bold">{r.pro_name}</p>
            <span className="shrink-0 text-[12px] text-white/40">{new Date(r.created_at).toLocaleString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
          </div>
          <p className="mt-1 text-[13px] text-white/65">{r.slot} · {r.address}</p>
          {r.phone && <a href={`tel:${r.phone.replace(/[^\d+]/g, '')}`} className="mt-1 block text-[13px] font-bold text-violet-soft">{r.phone}</a>}
          {r.comment && <p className="mt-1 text-[13px] text-white/50">{r.comment}</p>}
          <div className="no-scrollbar mt-3 flex gap-1.5 overflow-x-auto">
            {Object.entries(statusLabel).map(([k, l]) => (
              <button key={k} onClick={() => setStatus(r.id, k)} className={`h-9 shrink-0 rounded-full px-3 text-[12px] font-bold ${r.status === k ? 'bg-lime text-ink' : 'bg-white/[0.06] text-white/70'}`}>
                {l}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

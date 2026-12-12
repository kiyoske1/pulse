import { useCallback, useEffect, useState } from 'react'
import { events as demoEvents, type CityEvent, type Hue } from '../data/demo'
import { supabase } from './supabase'

export type EventRow = {
  id: string
  title: string
  category: string
  starts_at: string
  place: string
  address: string | null
  price: string | null
  about: string | null
  image_url: string | null
  link: string | null
  published: boolean
}

const huesList: Hue[] = ['violet', 'lime', 'rose', 'sky', 'teal', 'amber']
const days = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб']
const months = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек']

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()

export function toCityEvent(r: EventRow): CityEvent {
  const d = new Date(r.starts_at)
  const now = new Date()
  const diffDays = Math.round((startOfDay(d) - startOfDay(now)) / 86400000)
  const dow = d.getDay()
  const daysToWeekend = (6 - now.getDay() + 7) % 7
  const when: CityEvent['when'] = diffDays <= 0 ? 'today' : (dow === 0 || dow === 6) && diffDays <= daysToWeekend + 1 ? 'weekend' : 'week'
  return {
    id: r.id,
    title: r.title,
    cat: r.category,
    date: `${d.getDate()} ${months[d.getMonth()]}`,
    day: days[dow],
    time: d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
    place: r.place,
    price: r.price || 'Вход свободный',
    hue: huesList[[...r.id].reduce((a, c) => a + c.charCodeAt(0), 0) % huesList.length],
    when,
    about: r.about ?? '',
    image: r.image_url ?? undefined,
    link: r.link ?? undefined,
    address: r.address ?? undefined,
  }
}

/**
 * Upcoming events from the database. Without a backend, or while the database is still empty,
 * it returns the demo examples and `demo: true`, so the screens can say so.
 */
export function useEvents() {
  const [rows, setRows] = useState<EventRow[] | null>(null)
  const [loading, setLoading] = useState(!!supabase)
  const [nonce, setNonce] = useState(0)

  useEffect(() => {
    if (!supabase) return
    let alive = true
    const since = new Date(Date.now() - 6 * 3600 * 1000).toISOString()
    supabase
      .from('events')
      .select('*')
      .eq('published', true)
      .gte('starts_at', since)
      .order('starts_at')
      .limit(100)
      .then(({ data }) => {
        if (!alive) return
        setRows((data as EventRow[]) ?? [])
        setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [nonce])

  const reload = useCallback(() => setNonce((n) => n + 1), [])
  const real = rows && rows.length ? rows.map(toCityEvent) : null
  return { events: real ?? demoEvents, demo: !real, loading, reload }
}

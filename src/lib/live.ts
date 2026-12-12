// Live, real-world data for Tiraspol from open sources. Everything is fetched in the user's browser:
//  - OpenStreetMap via the Overpass API: places (cafés, shops, pharmacies…) and public-transport routes
//  - Open-Meteo: current weather and the next hours
//  - OSRM: driving / walking routes between two points
// Responses are cached in localStorage so the app opens instantly and stays light on these free services.

import { useCallback, useEffect, useState } from 'react'

export const TIRASPOL = { lat: 46.8403, lon: 29.6433 }
const BBOX = '46.795,29.555,46.885,29.705' // south,west,north,east

const OVERPASS = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter']

// ---------- cache ----------

function readCache<T>(key: string, maxAgeMs: number): T | null {
  try {
    const raw = localStorage.getItem(`pulse:${key}`)
    if (!raw) return null
    const { t, v } = JSON.parse(raw) as { t: number; v: T }
    return Date.now() - t < maxAgeMs ? v : null
  } catch {
    return null
  }
}

function writeCache(key: string, v: unknown) {
  try {
    localStorage.setItem(`pulse:${key}`, JSON.stringify({ t: Date.now(), v }))
  } catch {
    /* storage full or blocked: run without cache */
  }
}

async function overpass(query: string): Promise<OverpassEl[]> {
  let lastErr: unknown
  for (const url of OVERPASS) {
    try {
      const res = await fetch(url, { method: 'POST', body: new URLSearchParams({ data: query }) })
      if (!res.ok) throw new Error(`Overpass ${res.status}`)
      const json = (await res.json()) as { elements: OverpassEl[] }
      return json.elements
    } catch (e) {
      lastErr = e
    }
  }
  throw lastErr
}

type OverpassEl = {
  type: 'node' | 'way' | 'relation'
  id: number
  lat?: number
  lon?: number
  center?: { lat: number; lon: number }
  tags?: Record<string, string>
  members?: { type: string; role: string; geometry?: { lat: number; lon: number }[] }[]
}

// ---------- hook ----------

export type Live<T> = { data: T | null; loading: boolean; error: string | null; reload: () => void }

/** Loads `fetcher` once (cached for `maxAgeMs`), exposes loading / error / reload. */
export function useLive<T>(key: string, fetcher: () => Promise<T>, maxAgeMs: number): Live<T> {
  const [data, setData] = useState<T | null>(() => readCache<T>(key, maxAgeMs))
  const [loading, setLoading] = useState(data === null)
  const [error, setError] = useState<string | null>(null)
  const [nonce, setNonce] = useState(0)

  useEffect(() => {
    if (nonce === 0 && readCache<T>(key, maxAgeMs)) return
    let alive = true
    fetcher()
      .then((v) => {
        if (!alive) return
        writeCache(key, v)
        setData(v)
        setError(null)
      })
      .catch(() => alive && setError('Не удалось загрузить данные. Проверьте интернет.'))
      .finally(() => alive && setLoading(false))
    return () => {
      alive = false
    }
    // fetcher is a module-level function; key/maxAge are constants per call site
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, nonce])

  const reload = useCallback(() => {
    setLoading(true)
    setNonce((n) => n + 1)
  }, [])

  return { data, loading, error, reload }
}

// ---------- weather ----------

export type Weather = {
  temp: number
  feels: number
  humidity: number
  wind: number
  code: number
  text: string
  hours: { t: string; v: number }[]
}

const weatherText: [number[], string][] = [
  [[0], 'Ясно'],
  [[1], 'Преимущественно ясно'],
  [[2], 'Переменная облачность'],
  [[3], 'Пасмурно'],
  [[45, 48], 'Туман'],
  [[51, 53, 55, 56, 57], 'Морось'],
  [[61, 63, 65, 66, 67, 80, 81, 82], 'Дождь'],
  [[71, 73, 75, 77, 85, 86], 'Снег'],
  [[95, 96, 99], 'Гроза'],
]

export const describeWeather = (code: number) => weatherText.find(([c]) => c.includes(code))?.[1] ?? 'Погода'

export async function fetchWeather(): Promise<Weather> {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${TIRASPOL.lat}&longitude=${TIRASPOL.lon}` +
    '&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code' +
    '&hourly=temperature_2m&forecast_hours=6&wind_speed_unit=ms&timezone=auto'
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Open-Meteo ${res.status}`)
  const j = await res.json()
  return {
    temp: Math.round(j.current.temperature_2m),
    feels: Math.round(j.current.apparent_temperature),
    humidity: Math.round(j.current.relative_humidity_2m),
    wind: Math.round(j.current.wind_speed_10m),
    code: j.current.weather_code,
    text: describeWeather(j.current.weather_code),
    hours: (j.hourly.time as string[]).map((t, i) => ({ t: t.slice(11, 16), v: Math.round(j.hourly.temperature_2m[i]) })),
  }
}

// ---------- places ----------

export type LiveCat = 'food' | 'shop' | 'service' | 'culture'

export type LivePlace = {
  id: string
  name: string
  cat: LiveCat
  kind: string
  lat: number
  lon: number
  address?: string
  hours?: string
  phone?: string
  website?: string
}

const kinds: Record<string, [LiveCat, string]> = {
  'amenity=cafe': ['food', 'Кафе'],
  'amenity=restaurant': ['food', 'Ресторан'],
  'amenity=fast_food': ['food', 'Фастфуд'],
  'amenity=bar': ['food', 'Бар'],
  'amenity=pub': ['food', 'Паб'],
  'shop=bakery': ['food', 'Пекарня'],
  'shop=supermarket': ['shop', 'Супермаркет'],
  'shop=convenience': ['shop', 'Магазин'],
  'shop=mall': ['shop', 'Торговый центр'],
  'shop=department_store': ['shop', 'Универмаг'],
  'shop=clothes': ['shop', 'Одежда'],
  'shop=florist': ['shop', 'Цветы'],
  'shop=electronics': ['shop', 'Электроника'],
  'shop=mobile_phone': ['shop', 'Телефоны'],
  'amenity=marketplace': ['shop', 'Рынок'],
  'amenity=pharmacy': ['service', 'Аптека'],
  'amenity=bank': ['service', 'Банк'],
  'amenity=atm': ['service', 'Банкомат'],
  'amenity=fuel': ['service', 'АЗС'],
  'amenity=hospital': ['service', 'Больница'],
  'amenity=clinic': ['service', 'Клиника'],
  'amenity=post_office': ['service', 'Почта'],
  'shop=hairdresser': ['service', 'Парикмахерская'],
  'shop=car_repair': ['service', 'Автосервис'],
  'amenity=car_wash': ['service', 'Автомойка'],
  'amenity=cinema': ['culture', 'Кинотеатр'],
  'amenity=theatre': ['culture', 'Театр'],
  'tourism=museum': ['culture', 'Музей'],
  'tourism=gallery': ['culture', 'Галерея'],
  'tourism=attraction': ['culture', 'Достопримечательность'],
  'leisure=park': ['culture', 'Парк'],
  'leisure=stadium': ['culture', 'Стадион'],
  'leisure=sports_centre': ['culture', 'Спорткомплекс'],
  'amenity=place_of_worship': ['culture', 'Храм'],
}

export async function fetchPlaces(): Promise<LivePlace[]> {
  const groups: Record<string, string[]> = {}
  for (const k of Object.keys(kinds)) {
    const [key, val] = k.split('=')
    ;(groups[key] ??= []).push(val)
  }
  const sel = Object.entries(groups)
    .map(([k, vals]) => `nwr["${k}"~"^(${vals.join('|')})$"]["name"](${BBOX});`)
    .join('')
  const els = await overpass(`[out:json][timeout:40];(${sel});out center tags 1500;`)
  const out: LivePlace[] = []
  for (const e of els) {
    const t = e.tags ?? {}
    const lat = e.lat ?? e.center?.lat
    const lon = e.lon ?? e.center?.lon
    if (lat == null || lon == null) continue
    const match = Object.keys(kinds).find((k) => {
      const [key, val] = k.split('=')
      return t[key] === val
    })
    if (!match) continue
    const [cat, kind] = kinds[match]
    const street = t['addr:street']
    out.push({
      id: `${e.type[0]}${e.id}`,
      name: t['name:ru'] || t.name,
      cat,
      kind,
      lat,
      lon,
      address: street ? `${street}${t['addr:housenumber'] ? `, ${t['addr:housenumber']}` : ''}` : undefined,
      hours: t.opening_hours,
      phone: t.phone || t['contact:phone'],
      website: t.website || t['contact:website'],
    })
  }
  return out
}

// ---------- public transport ----------

export type TransitRoute = {
  id: string
  ref: string
  mode: 'bus' | 'trolleybus' | 'minibus'
  name: string
  from?: string
  to?: string
  lines: [number, number][][]
}

export async function fetchTransit(): Promise<TransitRoute[]> {
  const els = await overpass(
    `[out:json][timeout:60];relation["type"="route"]["route"~"^(bus|trolleybus|minibus|share_taxi)$"](${BBOX});out geom tags;`,
  )
  const routes: TransitRoute[] = els
    .filter((e) => e.type === 'relation')
    .map((e) => {
      const t = e.tags ?? {}
      const lines = (e.members ?? [])
        .filter((m) => m.type === 'way' && m.geometry && !/stop|platform/.test(m.role))
        .map((m) => m.geometry!.map((g) => [g.lat, g.lon] as [number, number]))
      const mode: TransitRoute['mode'] = t.route === 'trolleybus' ? 'trolleybus' : t.route === 'bus' ? 'bus' : 'minibus'
      return { id: String(e.id), ref: t.ref || '—', mode, name: t['name:ru'] || t.name || `Маршрут ${t.ref ?? ''}`, from: t.from, to: t.to, lines }
    })
    .filter((r) => r.lines.length)
  // One entry per ref+mode (OSM keeps each direction as its own relation)
  const seen = new Map<string, TransitRoute>()
  for (const r of routes) {
    const k = `${r.mode}:${r.ref}`
    const prev = seen.get(k)
    if (prev) prev.lines.push(...r.lines)
    else seen.set(k, { ...r })
  }
  return [...seen.values()].sort((a, b) => a.mode.localeCompare(b.mode) || a.ref.localeCompare(b.ref, 'ru', { numeric: true }))
}

// ---------- routing ----------

export type RouteResult = { coords: [number, number][]; km: number; min: number }

/** Street route via the public OSRM server. For production, host OSRM or use a paid router. */
export async function fetchRoute(from: [number, number], to: [number, number], profile: 'driving' | 'foot'): Promise<RouteResult> {
  const base = profile === 'foot' ? 'https://routing.openstreetmap.de/routed-foot/route/v1/foot' : 'https://router.project-osrm.org/route/v1/driving'
  const res = await fetch(`${base}/${from[1]},${from[0]};${to[1]},${to[0]}?overview=full&geometries=geojson`)
  if (!res.ok) throw new Error(`OSRM ${res.status}`)
  const j = await res.json()
  const r = j.routes?.[0]
  if (!r) throw new Error('no route')
  return {
    coords: (r.geometry.coordinates as [number, number][]).map(([lon, lat]) => [lat, lon]),
    km: r.distance / 1000,
    min: Math.max(1, Math.round(r.duration / 60)),
  }
}

export const distanceKm = (a: [number, number], b: [number, number]) => {
  const R = 6371
  const dLat = ((b[0] - a[0]) * Math.PI) / 180
  const dLon = ((b[1] - a[1]) * Math.PI) / 180
  const s = Math.sin(dLat / 2) ** 2 + Math.cos((a[0] * Math.PI) / 180) * Math.cos((b[0] * Math.PI) / 180) * Math.sin(dLon / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(s))
}

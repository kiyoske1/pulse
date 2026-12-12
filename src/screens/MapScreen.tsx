import { AnimatePresence, motion } from 'framer-motion'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { Bus, Car, Footprints, Globe, Loader2, LocateFixed, Minus, Navigation, Phone, Plus, RefreshCw, Search, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatedButton } from '../components/AnimatedButton'
import { Chips } from '../components/Chips'
import { useApp } from '../lib/app'
import { distanceKm, fetchPlaces, fetchRoute, fetchTransit, TIRASPOL, useLive, type LiveCat, type LivePlace, type RouteResult, type TransitRoute } from '../lib/live'

const DAY = 24 * 3600 * 1000
const plural = (n: number, one: string, few: string, many: string) =>
  `${n} ${n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? few : many}`
const catColor: Record<LiveCat, string> = { food: '#ffb86b', shop: '#B7FF72', service: '#6fb6ff', culture: '#c7a6ff' }
const modeLabel = { bus: 'Автобус', trolleybus: 'Троллейбус', minibus: 'Маршрутка' }
const modeColor = { bus: '#6fb6ff', trolleybus: '#B7FF72', minibus: '#ff7aa8' }

type Filter = 'all' | LiveCat | 'transit'
const filters: { id: Filter; label: string }[] = [
  { id: 'all', label: 'Все' },
  { id: 'transit', label: 'Маршрутки' },
  { id: 'food', label: 'Еда' },
  { id: 'shop', label: 'Магазины' },
  { id: 'service', label: 'Услуги' },
  { id: 'culture', label: 'Досуг' },
]

export function MapScreen() {
  const { go, toast, mapMode, setMapMode } = useApp()
  const places = useLive('places-v1', fetchPlaces, DAY)
  const transit = useLive('transit-v1', fetchTransit, 7 * DAY)
  const [filter, setFilter] = useState<Filter>(mapMode === 'transit' ? 'transit' : 'all')
  const transitOn = filter === 'transit'
  const [sel, setSel] = useState<LivePlace | null>(null)
  const [line, setLine] = useState<TransitRoute | null>(null)
  const [me, setMe] = useState<[number, number] | null>(null)
  const [route, setRoute] = useState<{ car: RouteResult; walkMin: number } | null>(null)
  const [routing, setRouting] = useState(false)
  const [q, setQ] = useState('')

  const box = useRef<HTMLDivElement>(null)
  const map = useRef<L.Map | null>(null)
  const layers = useRef<{ places: L.LayerGroup; route: L.LayerGroup; transit: L.LayerGroup; me: L.LayerGroup } | null>(null)

  // create the map once
  useEffect(() => {
    if (!box.current || map.current) return
    const m = L.map(box.current, { zoomControl: false, attributionControl: false, preferCanvas: true }).setView([TIRASPOL.lat, TIRASPOL.lon], 14)
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', { subdomains: 'abcd', maxZoom: 19 }).addTo(m)
    layers.current = {
      transit: L.layerGroup().addTo(m),
      route: L.layerGroup().addTo(m),
      places: L.layerGroup().addTo(m),
      me: L.layerGroup().addTo(m),
    }
    map.current = m
    const t = setTimeout(() => m.invalidateSize(), 450) // after the screen transition settles
    return () => {
      clearTimeout(t)
      m.remove()
      map.current = null
    }
  }, [])

  const changeFilter = (f: Filter) => {
    setFilter(f)
    setMapMode(f === 'transit' ? 'transit' : 'places')
    setSel(null)
    setRoute(null)
    setLine(null)
  }

  // geolocation
  useEffect(() => {
    if (!('geolocation' in navigator)) return
    const id = navigator.geolocation.watchPosition(
      (p) => setMe([p.coords.latitude, p.coords.longitude]),
      () => {},
      { enableHighAccuracy: true, maximumAge: 30000 },
    )
    return () => navigator.geolocation.clearWatch(id)
  }, [])

  useEffect(() => {
    const g = layers.current?.me
    if (!g) return
    g.clearLayers()
    if (!me) return
    L.circle(me, { radius: 60, color: '#8957FF', weight: 0, fillOpacity: 0.2 }).addTo(g)
    L.circleMarker(me, { radius: 7, color: '#fff', weight: 3, fillColor: '#8957FF', fillOpacity: 1 }).addTo(g)
  }, [me])

  const needle = q.trim().toLowerCase()
  const shown = useMemo(
    () =>
      (places.data ?? []).filter(
        (p) => (filter === 'all' || p.cat === filter) && (!needle || p.name.toLowerCase().includes(needle) || p.kind.toLowerCase().includes(needle)),
      ),
    [places.data, filter, needle],
  )

  // place markers (canvas circles: fast even with ~1500 places)
  useEffect(() => {
    const g = layers.current?.places
    if (!g) return
    g.clearLayers()
    if (transitOn) return
    for (const p of shown) {
      const active = sel?.id === p.id
      L.circleMarker([p.lat, p.lon], {
        radius: active ? 11 : 6,
        color: active ? '#080910' : catColor[p.cat],
        weight: active ? 3 : 1.5,
        fillColor: active ? '#B7FF72' : catColor[p.cat],
        fillOpacity: active ? 1 : 0.55,
      })
        .on('click', () => {
          setSel(p)
          setRoute(null)
        })
        .addTo(g)
    }
  }, [shown, sel, transitOn])

  // public-transport lines
  useEffect(() => {
    const g = layers.current?.transit
    if (!g) return
    g.clearLayers()
    if (!transitOn || !transit.data) return
    for (const r of line ? [line] : transit.data) {
      L.polyline(r.lines, { color: modeColor[r.mode], weight: line ? 5 : 2, opacity: line ? 0.95 : 0.35 }).addTo(g)
    }
    if (line && map.current) map.current.fitBounds(L.latLngBounds(line.lines.flat()), { padding: [40, 40] })
  }, [transitOn, transit.data, line])

  // street route
  useEffect(() => {
    const g = layers.current?.route
    if (!g) return
    g.clearLayers()
    if (!route) return
    L.polyline(route.car.coords, { color: '#B7FF72', weight: 10, opacity: 0.2 }).addTo(g)
    L.polyline(route.car.coords, { color: '#B7FF72', weight: 4, opacity: 0.95 }).addTo(g)
    map.current?.fitBounds(L.latLngBounds(route.car.coords), { padding: [60, 60] })
  }, [route])

  const origin = me ?? ([TIRASPOL.lat, TIRASPOL.lon] as [number, number])

  const buildRoute = async () => {
    if (!sel) return
    setRouting(true)
    try {
      const car = await fetchRoute(origin, [sel.lat, sel.lon], 'driving')
      setRoute({ car, walkMin: Math.round((car.km / 4.8) * 60) })
      if (!me) toast('Геолокация выключена: маршрут от центра города', 'info')
    } catch {
      toast('Не удалось построить маршрут', 'info')
    } finally {
      setRouting(false)
    }
  }

  const zoom = (d: number) => map.current?.setZoom(map.current.getZoom() + d)
  const locate = () => {
    if (me) map.current?.flyTo(me, 16)
    else {
      toast('Разрешите доступ к геопозиции в браузере', 'info')
      map.current?.flyTo([TIRASPOL.lat, TIRASPOL.lon], 14)
    }
  }

  const status = transitOn ? transit : places
  const count = transitOn ? plural(transit.data?.length ?? 0, 'маршрут', 'маршрута', 'маршрутов') : plural(shown.length, 'место', 'места', 'мест')

  return (
    <div className="relative h-full overflow-hidden bg-[#0a0c15]">
      <div ref={box} className="absolute inset-0 z-0" />
      <div className="pointer-events-none absolute inset-x-0 top-0 z-[5] h-56 bg-gradient-to-b from-ink via-ink/80 to-transparent" />

      {/* Top overlay */}
      <div className="absolute inset-x-0 top-0 z-10 px-5 pt-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="text-[28px] font-extrabold tracking-[-0.03em]">Карта города</h1>
            <p className="flex items-center gap-1.5 text-[13px] font-semibold text-white/50">
              {status.loading && <Loader2 className="size-3.5 animate-spin" />}
              {status.loading ? 'Загружаем данные OpenStreetMap…' : `${count} · Тирасполь`}
            </p>
          </div>
          {status.error && !status.loading && (
            <motion.button whileTap={{ scale: 0.9 }} onClick={status.reload} className="glass-strong flex h-10 shrink-0 items-center gap-1.5 rounded-full px-3 text-[12px] font-bold">
              <RefreshCw className="size-4" /> Повторить
            </motion.button>
          )}
        </div>
        {!transitOn && (
          <label className="glass-strong mt-3 flex h-11 items-center gap-2 rounded-2xl px-3.5">
            <Search className="size-4 text-white/50" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Кафе, аптека, банк…" aria-label="Поиск по карте" className="flex-1 bg-transparent text-[16px] outline-none placeholder:text-white/40" />
            {q && (
              <button onClick={() => setQ('')} aria-label="Очистить">
                <X className="size-4" />
              </button>
            )}
          </label>
        )}
        <div className="mt-2.5">
          <Chips id="map" items={filters} value={filter} onChange={changeFilter} />
        </div>
      </div>

      {/* Controls */}
      <div className="absolute top-1/2 right-4 z-10 flex -translate-y-1/2 flex-col gap-2">
        {[
          { i: Plus, l: 'Приблизить', f: () => zoom(1) },
          { i: Minus, l: 'Отдалить', f: () => zoom(-1) },
          { i: LocateFixed, l: 'Моё местоположение', f: locate },
        ].map(({ i: I, l, f }) => (
          <motion.button key={l} whileTap={{ scale: 0.85 }} onClick={f} aria-label={l} className="glass-strong grid size-11 place-items-center rounded-2xl">
            <I className="size-5" />
          </motion.button>
        ))}
      </div>

      {/* Attribution (required by OpenStreetMap and CARTO) */}
      <p className="absolute bottom-[calc(max(env(safe-area-inset-bottom),12px)+80px)] left-4 z-10 text-[10px] text-white/40">
        © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" className="underline">OpenStreetMap</a> · ©{' '}
        <a href="https://carto.com/attributions" target="_blank" rel="noreferrer" className="underline">CARTO</a>
      </p>

      {/* Transit panel */}
      <AnimatePresence>
        {transitOn && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            className="glass-strong absolute inset-x-3 bottom-[calc(max(env(safe-area-inset-bottom),12px)+96px)] z-10 rounded-[28px] p-4"
          >
            {line ? (
              <div className="flex items-start gap-3">
                <span className="grid h-11 min-w-11 place-items-center rounded-2xl px-2 text-[16px] font-extrabold text-ink" style={{ background: modeColor[line.mode] }}>
                  {line.ref}
                </span>
                <div className="flex-1">
                  <p className="text-[12px] font-bold text-white/50">{modeLabel[line.mode]}</p>
                  <p className="text-[15px] leading-tight font-bold">{line.from && line.to ? `${line.from} — ${line.to}` : line.name}</p>
                </div>
                <button onClick={() => setLine(null)} aria-label="Все маршруты" className="grid size-8 place-items-center rounded-full bg-white/[0.08]">
                  <X className="size-4" />
                </button>
              </div>
            ) : transit.data?.length ? (
              <>
                <p className="mb-2.5 flex items-center gap-1.5 text-[13px] font-bold text-white/60">
                  <Bus className="size-4" /> Выберите маршрут
                </p>
                <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
                  {transit.data.map((r) => (
                    <motion.button key={r.id} whileTap={{ scale: 0.9 }} onClick={() => setLine(r)} className="flex h-11 shrink-0 items-center gap-1.5 rounded-2xl bg-white/[0.06] px-3 text-[14px] font-extrabold">
                      <span className="size-2.5 rounded-full" style={{ background: modeColor[r.mode] }} />
                      {r.ref}
                    </motion.button>
                  ))}
                </div>
              </>
            ) : (
              <p className="text-[13px] text-white/55">{transit.loading ? 'Загружаем схемы маршрутов…' : 'В OpenStreetMap пока нет маршрутов для этого района.'}</p>
            )}
            <p className="mt-3 text-[11px] text-white/35">Схемы из OpenStreetMap. Где сейчас едет машина, перевозчики не публикуют.</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Place card */}
      <AnimatePresence>
        {sel && !transitOn && (
          <motion.div
            key={sel.id}
            initial={{ y: 60, opacity: 0, scale: 0.96 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 60, opacity: 0, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
            className="glass-strong absolute inset-x-3 bottom-[calc(max(env(safe-area-inset-bottom),12px)+96px)] z-20 rounded-[30px] p-5"
          >
            <div className="flex items-start gap-3">
              <span className="mt-1.5 size-3 shrink-0 rounded-full" style={{ background: catColor[sel.cat], boxShadow: `0 0 12px ${catColor[sel.cat]}` }} />
              <div className="flex-1">
                <p className="text-[12px] font-bold text-white/50">
                  {sel.kind} · {distanceKm(origin, [sel.lat, sel.lon]).toFixed(1)} км{me ? '' : ' от центра'}
                </p>
                <p className="text-[18px] leading-tight font-extrabold">{sel.name}</p>
                {sel.address && <p className="mt-0.5 text-[13px] text-white/60">{sel.address}</p>}
                {sel.hours && <p className="mt-0.5 text-[12px] text-white/45">Часы: {sel.hours}</p>}
              </div>
              <button onClick={() => { setSel(null); setRoute(null) }} aria-label="Закрыть" className="grid size-8 place-items-center rounded-full bg-white/[0.08]">
                <X className="size-4" />
              </button>
            </div>
            <AnimatePresence initial={false}>
              {route && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <div className="rounded-2xl bg-white/[0.05] p-3">
                      <p className="flex items-center gap-1.5 text-[12px] font-bold text-white/50"><Footprints className="size-4" /> Пешком</p>
                      <p className="mt-1 text-[17px] font-extrabold">~{route.walkMin} мин</p>
                    </div>
                    <div className="rounded-2xl bg-white/[0.05] p-3">
                      <p className="flex items-center gap-1.5 text-[12px] font-bold text-white/50"><Car className="size-4" /> На машине</p>
                      <p className="mt-1 text-[17px] font-extrabold">{route.car.min} мин · {route.car.km.toFixed(1)} км</p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            {(sel.phone || sel.website) && (
              <div className="mt-4 flex flex-wrap gap-2">
                {sel.phone && (
                  <a href={`tel:${sel.phone.split(/[;,]/)[0].replace(/[^\d+]/g, '')}`} className="flex h-11 items-center gap-1.5 rounded-2xl bg-white/[0.07] px-3.5 text-[13px] font-bold">
                    <Phone className="size-4" /> {sel.phone.split(/[;,]/)[0]}
                  </a>
                )}
                {sel.website && (
                  <a href={sel.website.startsWith('http') ? sel.website : `https://${sel.website}`} target="_blank" rel="noreferrer" className="flex h-11 items-center gap-1.5 rounded-2xl bg-white/[0.07] px-3.5 text-[13px] font-bold">
                    <Globe className="size-4" /> Сайт
                  </a>
                )}
              </div>
            )}
            <div className="mt-3">
              {route ? (
                <AnimatedButton full variant="violet" icon={<Car className="size-5" />} onClick={() => go('taxi')}>
                  Вызвать такси сюда
                </AnimatedButton>
              ) : (
                <AnimatedButton full loading={routing} icon={<Navigation className="size-5" />} onClick={buildRoute}>
                  Построить маршрут
                </AnimatedButton>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

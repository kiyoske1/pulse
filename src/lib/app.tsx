import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { notices as seedNotices, venues, type Notice } from '../data/demo'
import { useAuth } from './auth'
import { supabase } from './supabase'

export type Tab = 'home' | 'map' | 'notifications' | 'profile'
export type Screen = Tab | 'taxi' | 'delivery' | 'events' | 'services' | 'admin'
export type Sheet = null | 'pulse' | 'more' | 'payments' | 'cart' | 'search'
export type ToastKind = 'success' | 'info'
export type ToastItem = { id: number; text: string; kind: ToastKind }

export const tabs: Tab[] = ['home', 'map', 'notifications', 'profile']
export const isTab = (s: Screen): s is Tab => (tabs as string[]).includes(s)

type CartLine = { itemId: string; venueId: string; qty: number }

type AppState = {
  screen: Screen
  direction: 1 | -1
  go: (s: Screen) => void
  mapMode: 'places' | 'transit'
  setMapMode: (m: 'places' | 'transit') => void
  back: () => void
  sheet: Sheet
  openSheet: (s: Sheet) => void
  toasts: ToastItem[]
  toast: (text: string, kind?: ToastKind) => void
  cart: CartLine[]
  cartCount: number
  cartTotal: number
  cartBump: number
  setQty: (venueId: string, itemId: string, delta: number) => void
  clearCart: () => void
  notices: Notice[]
  unread: number
  readAll: () => void
  readOne: (id: string) => void
  favorites: string[]
  toggleFav: (id: string) => void
  balance: number
  spend: (sum: number) => void
  topUp: (sum: number) => void
}

const Ctx = createContext<AppState | null>(null)

const findItem = (venueId: string, itemId: string) =>
  venues.find((v) => v.id === venueId)?.menu.find((m) => m.id === itemId)

export function AppProvider({ children }: { children: ReactNode }) {
  const [history, setHistory] = useState<Screen[]>(['home'])
  const [direction, setDirection] = useState<1 | -1>(1)
  const [sheet, setSheet] = useState<Sheet>(null)
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const [cart, setCart] = useState<CartLine[]>([])
  const [cartBump, setCartBump] = useState(0)
  const [notices, setNotices] = useState(seedNotices)
  const [favorites, setFavorites] = useState<string[]>(['v3', 'e1', 's4'])
  const [balance, setBalance] = useState(1284.5)
  const [mapMode, setMapMode] = useState<'places' | 'transit'>('places')

  const screen = history[history.length - 1]
  const { session } = useAuth()
  const uid = session?.user.id

  // Signed in: favourites live in the database
  useEffect(() => {
    if (!supabase || !uid) return
    supabase
      .from('favorites')
      .select('item_id')
      .then(({ data }) => data && setFavorites(data.map((r) => r.item_id as string)))
  }, [uid])

  const toggleFav = useCallback(
    (id: string) => {
      const on = favorites.includes(id)
      setFavorites((f) => (on ? f.filter((x) => x !== id) : [...f, id]))
      if (supabase && uid) {
        const q = on ? supabase.from('favorites').delete().eq('item_id', id) : supabase.from('favorites').insert({ item_id: id })
        q.then(({ error }) => error && console.warn('favorites', error.message))
      }
    },
    [favorites, uid],
  )

  const go = useCallback((s: Screen) => {
    setSheet(null)
    setHistory((h) => {
      if (h[h.length - 1] === s) return h
      if (isTab(s)) {
        setDirection(tabs.indexOf(s) >= tabs.indexOf(isTab(h[0]) ? h[0] : 'home') ? 1 : -1)
        return [s]
      }
      setDirection(1)
      return [...h, s]
    })
  }, [])

  const back = useCallback(() => {
    setDirection(-1)
    setHistory((h) => (h.length > 1 ? h.slice(0, -1) : ['home']))
  }, [])

  const toast = useCallback((text: string, kind: ToastKind = 'success') => {
    const id = Date.now() + Math.random()
    setToasts((t) => [...t.slice(-2), { id, text, kind }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2800)
  }, [])

  const setQty = useCallback((venueId: string, itemId: string, delta: number) => {
    setCart((c) => {
      const line = c.find((l) => l.itemId === itemId)
      if (!line) return delta > 0 ? [...c, { venueId, itemId, qty: delta }] : c
      const qty = line.qty + delta
      return qty <= 0 ? c.filter((l) => l.itemId !== itemId) : c.map((l) => (l.itemId === itemId ? { ...l, qty } : l))
    })
    if (delta > 0) setCartBump((b) => b + 1)
  }, [])

  const value = useMemo<AppState>(() => {
    const cartCount = cart.reduce((s, l) => s + l.qty, 0)
    const cartTotal = cart.reduce((s, l) => s + (findItem(l.venueId, l.itemId)?.price ?? 0) * l.qty, 0)
    return {
      screen,
      direction,
      go,
      mapMode,
      setMapMode,
      back,
      sheet,
      openSheet: setSheet,
      toasts,
      toast,
      cart,
      cartCount,
      cartTotal,
      cartBump,
      setQty,
      clearCart: () => setCart([]),
      notices,
      unread: notices.filter((n) => n.unread).length,
      readAll: () => setNotices((n) => n.map((x) => ({ ...x, unread: false }))),
      readOne: (id) => setNotices((n) => n.map((x) => (x.id === id ? { ...x, unread: false } : x))),
      favorites,
      toggleFav,
      balance,
      spend: (sum) => setBalance((b) => Math.max(0, b - sum)),
      topUp: (sum) => setBalance((b) => b + sum),
    }
  }, [screen, direction, go, mapMode, back, sheet, toasts, toast, cart, cartBump, setQty, notices, favorites, toggleFav, balance])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useApp() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useApp outside AppProvider')
  return v
}

export { findItem }

export const money = (n: number) =>
  `${n.toLocaleString('ru-RU', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })} руб.`

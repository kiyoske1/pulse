import { motion } from 'framer-motion'
import { Bike, Clock, Star } from 'lucide-react'
import type { Hue } from '../data/demo'
import { item, press, spring } from '../lib/motion'
import { Artwork } from './Artwork'

type Props = {
  id: string
  name: string
  tags: string
  rating: number
  hue: Hue
  time?: string
  fee?: number
  promo?: string
  onOpen: () => void
  layout?: 'wide' | 'tile'
}

/** Venue / business card. `wide` for lists (Доставка), `tile` for the Home rail. */
export function BusinessCard({ id, name, tags, rating, hue, time, fee, promo, onOpen, layout = 'wide' }: Props) {
  if (layout === 'tile') {
    return (
      <motion.button variants={item} whileTap={press} transition={spring} onClick={onOpen} className="w-[156px] shrink-0 snap-start text-left">
        <div className="relative h-[156px] overflow-hidden rounded-[26px] border border-white/10">
          <Artwork hue={hue} seed={id} motif="rings" className="absolute inset-0 size-full" />
          <span className="absolute bottom-3 left-3 flex items-center gap-1 rounded-full bg-black/40 px-2 py-1 text-[12px] font-bold backdrop-blur-md">
            <Star className="size-3.5 fill-lime text-lime" />
            {rating.toFixed(1)}
          </span>
        </div>
        <p className="mt-2.5 truncate text-[14px] font-bold">{name}</p>
        <p className="truncate text-[12px] text-white/50">{tags}</p>
      </motion.button>
    )
  }
  return (
    <motion.button variants={item} whileTap={press} transition={spring} onClick={onOpen} className="glass w-full overflow-hidden rounded-[28px] text-left">
      <div className="relative h-[132px]">
        <Artwork hue={hue} seed={id} className="absolute inset-0 size-full" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
        {promo && (
          <span className="absolute top-3 left-3 rounded-full bg-lime px-2.5 py-1 text-[11px] font-extrabold text-ink">{promo}</span>
        )}
      </div>
      <div className="flex items-center gap-3 p-4">
        <div className="flex-1">
          <p className="truncate text-[16px] font-bold">{name}</p>
          <p className="mt-0.5 truncate text-[13px] text-white/50">{tags}</p>
          <div className="mt-2 flex items-center gap-3 text-[12px] font-semibold text-white/70">
            {time && <span className="flex items-center gap-1"><Clock className="size-3.5" />{time} мин</span>}
            {fee !== undefined && <span className="flex items-center gap-1"><Bike className="size-3.5" />{fee ? `${fee} руб.` : 'Бесплатно'}</span>}
          </div>
        </div>
        <span className="flex items-center gap-1 rounded-full bg-white/[0.06] px-2.5 py-1.5 text-[13px] font-bold">
          <Star className="size-3.5 fill-lime text-lime" />
          {rating.toFixed(1)}
        </span>
      </div>
    </motion.button>
  )
}

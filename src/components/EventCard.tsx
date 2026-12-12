import { motion } from 'framer-motion'
import { CalendarDays, Heart, MapPin, Users } from 'lucide-react'
import type { CityEvent } from '../data/demo'
import { useApp } from '../lib/app'
import { item, press, spring } from '../lib/motion'
import { Artwork } from './Artwork'

type Props = { event: CityEvent; onOpen: () => void; variant?: 'hero' | 'compact' }

/** Event card. `hero` is the big poster used in Афиша, `compact` is the horizontal rail card on Home. */
export function EventCard({ event: e, onOpen, variant = 'hero' }: Props) {
  const { favorites, toggleFav } = useApp()
  const fav = favorites.includes(e.id)

  if (variant === 'compact') {
    return (
      <motion.button
        variants={item}
        whileTap={press}
        transition={spring}
        onClick={onOpen}
        className="glass relative w-[232px] shrink-0 snap-start overflow-hidden rounded-[26px] text-left"
      >
        <div className="relative h-[120px]">
          {e.image ? <img src={e.image} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" /> : <Artwork hue={e.hue} seed={e.id} className="absolute inset-0 size-full" />}
          <span className="absolute top-3 left-3 rounded-full bg-black/35 px-2.5 py-1 text-[11px] font-bold backdrop-blur-md">
            {e.time}
          </span>
        </div>
        <div className="p-4 pt-3">
          <p className="text-[11px] font-bold text-lime/90">{e.cat}</p>
          <p className="mt-1 line-clamp-2 text-[15px] leading-tight font-bold">{e.title}</p>
          <p className="mt-2 flex items-center gap-1 text-[12px] text-white/50">
            <MapPin className="size-3.5" /> {e.place}
          </p>
        </div>
      </motion.button>
    )
  }

  return (
    <motion.div
      variants={item}
      whileTap={press}
      transition={spring}
      onClick={onOpen}
      role="button"
      tabIndex={0}
      onKeyDown={(k) => k.key === 'Enter' && onOpen()}
      className="relative h-[300px] cursor-pointer overflow-hidden rounded-[32px] border border-white/10"
    >
      {e.image ? <img src={e.image} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" /> : <Artwork hue={e.hue} seed={e.id} className="absolute inset-0 size-full" />}
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
      <div className="absolute top-4 right-4 left-4 flex items-start justify-between">
        <div className="glass rounded-[18px] px-3 py-2 text-center">
          <p className="font-display text-[20px] leading-none font-semibold">{e.date.split(' ')[0]}</p>
          <p className="mt-1 text-[11px] font-bold text-white/60 uppercase">{e.date.split(' ')[1]}</p>
        </div>
        <motion.button
          whileTap={{ scale: 0.8 }}
          aria-label={fav ? 'Убрать из избранного' : 'В избранное'}
          onClick={(ev) => {
            ev.stopPropagation()
            toggleFav(e.id)
          }}
          className="glass grid size-11 place-items-center rounded-full"
        >
          <motion.span key={String(fav)} initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 15 }}>
            <Heart className={`size-5 ${fav ? 'fill-lime text-lime' : 'text-white'}`} />
          </motion.span>
        </motion.button>
      </div>
      <div className="absolute right-5 bottom-5 left-5">
        <span className="rounded-full bg-white/12 px-2.5 py-1 text-[11px] font-bold text-lime backdrop-blur-md">{e.cat}</span>
        <h3 className="mt-3 text-[23px] leading-[1.1] font-extrabold tracking-[-0.02em]">{e.title}</h3>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-white/65">
          <span className="flex items-center gap-1.5"><CalendarDays className="size-4" />{e.day}, {e.time}</span>
          <span className="flex items-center gap-1.5"><MapPin className="size-4" />{e.place}</span>
          {e.going !== undefined && <span className="flex items-center gap-1.5"><Users className="size-4" />{e.going}</span>}
        </div>
      </div>
    </motion.div>
  )
}

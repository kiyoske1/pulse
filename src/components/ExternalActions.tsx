import { motion } from 'framer-motion'
import { Copy, Globe, MessageCircle, Phone, Smartphone } from 'lucide-react'
import type { Link } from '../data/partners'
import { useApp } from '../lib/app'
import { press } from '../lib/motion'

const icon = { call: Phone, site: Globe, whatsapp: MessageCircle, viber: MessageCircle, app: Smartphone }

/** Buttons that hand the user over to a real service: phone call, site, messenger or app store. */
export function ExternalActions({ links, primaryFirst = true }: { links: Link[]; primaryFirst?: boolean }) {
  return (
    <div className="flex flex-wrap gap-2">
      {links.map((l, i) => {
        const I = icon[l.kind]
        const primary = primaryFirst && i === 0
        return (
          <motion.a
            key={l.href}
            href={l.href}
            target={l.kind === 'call' ? undefined : '_blank'}
            rel="noopener noreferrer"
            whileTap={press}
            className={`flex min-h-11 items-center gap-2 rounded-2xl px-3.5 py-2 text-[13px] font-bold ${primary ? 'bg-lime text-ink' : 'bg-white/[0.07] text-white'}`}
          >
            <I className="size-4 shrink-0" />
            <span>
              {l.label}
              {l.note && <span className={`block text-[11px] font-semibold ${primary ? 'text-ink/60' : 'text-white/45'}`}>{l.note}</span>}
            </span>
          </motion.a>
        )
      })}
    </div>
  )
}

/** Copies text for the user to paste into a call script or messenger. */
export function CopyButton({ text, label, done }: { text: string; label: string; done: string }) {
  const { toast } = useApp()
  return (
    <motion.button
      whileTap={press}
      onClick={() =>
        navigator.clipboard
          .writeText(text)
          .then(() => toast(done))
          .catch(() => toast('Не удалось скопировать: браузер запретил доступ', 'info'))
      }
      className="flex h-11 items-center gap-2 rounded-2xl border border-white/10 px-3.5 text-[13px] font-bold text-white/80"
    >
      <Copy className="size-4" /> {label}
    </motion.button>
  )
}

export function PartnerNote() {
  return (
    <p className="text-[11px] leading-snug text-white/35">
      Номера и ссылки взяты с сайтов служб и из городских справочников. PULSE не связан с этими службами и ничего им не передаёт: звонок или заказ идёт напрямую через них.
    </p>
  )
}

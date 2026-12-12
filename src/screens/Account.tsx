import { motion } from 'framer-motion'
import { Mail, Shield, Wrench } from 'lucide-react'
import { useEffect, useState } from 'react'
import { AnimatedButton } from '../components/AnimatedButton'
import { useApp } from '../lib/app'
import { useAuth } from '../lib/auth'
import { item, press } from '../lib/motion'
import { supabase } from '../lib/supabase'
import { statusLabel } from './Admin'

const field = 'w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-[16px] outline-none placeholder:text-white/35 focus:border-violet/60'

/** Sign-in by e-mail link (Supabase). */
export function SignInCard() {
  const { signIn } = useAuth()
  const { toast } = useApp()
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  return (
    <motion.form
      variants={item}
      onSubmit={async (e) => {
        e.preventDefault()
        if (!/^\S+@\S+\.\S+$/.test(email)) return toast('Проверьте адрес почты', 'info')
        setBusy(true)
        const err = await signIn(email.trim())
        setBusy(false)
        if (err) toast(`Не получилось: ${err}`, 'info')
        else setSent(true)
      }}
      className="glass-strong mt-6 rounded-[28px] p-5"
    >
      <p className="flex items-center gap-2 text-[17px] font-extrabold"><Mail className="size-5 text-lime" /> Войти в PULSE</p>
      {sent ? (
        <p className="mt-2 text-[14px] leading-relaxed text-white/65">Мы отправили ссылку на {email}. Откройте письмо на этом устройстве и нажмите на ссылку, вход произойдёт автоматически.</p>
      ) : (
        <>
          <p className="mt-1 text-[13px] text-white/55">Заявки, избранное и профиль будут сохраняться на всех ваших устройствах.</p>
          <input className={`${field} mt-4`} type="email" inputMode="email" autoComplete="email" placeholder="you@mail.com" value={email} onChange={(e) => setEmail(e.target.value)} aria-label="Почта" />
          <AnimatedButton full className="mt-3" loading={busy} type="submit">Получить ссылку для входа</AnimatedButton>
        </>
      )}
    </motion.form>
  )
}

type Req = { id: string; pro_name: string; slot: string; address: string; status: string; created_at: string }

/** The signed-in user's service requests, live from the database. */
export function MyRequests() {
  const { session } = useAuth()
  const [rows, setRows] = useState<Req[] | null>(null)
  const uid = session?.user.id
  useEffect(() => {
    if (!supabase || !uid) return
    supabase
      .from('service_requests')
      .select('id,pro_name,slot,address,status,created_at')
      .eq('user_id', uid)
      .order('created_at', { ascending: false })
      .limit(20)
      .then(({ data }) => setRows((data as Req[]) ?? []))
  }, [uid])
  if (!rows) return null
  return (
    <>
      <motion.h2 variants={item} className="mt-8 mb-3 text-[20px] font-extrabold">Мои заявки</motion.h2>
      {rows.length ? (
        <div className="glass divide-y divide-white/[0.06] rounded-[28px]">
          {rows.map((r) => (
            <div key={r.id} className="flex items-center gap-3 px-4 py-3.5">
              <span className="grid size-10 place-items-center rounded-2xl bg-white/[0.06]"><Wrench className="size-5 text-violet-soft" /></span>
              <span className="flex-1">
                <span className="block truncate text-[14px] font-bold">{r.pro_name}</span>
                <span className="block truncate text-[12px] text-white/45">{r.slot} · {r.address}</span>
              </span>
              <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${r.status === 'done' ? 'bg-lime/15 text-lime' : r.status === 'cancelled' ? 'bg-white/[0.06] text-white/50' : 'bg-violet/20 text-violet-soft'}`}>
                {statusLabel[r.status] ?? r.status}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-[14px] text-white/45">Заявок пока нет. Мастера ждут в разделе «Услуги».</p>
      )}
    </>
  )
}

export function AdminEntry() {
  const { profile } = useAuth()
  const { go } = useApp()
  if (!profile?.is_admin) return null
  return (
    <motion.button variants={item} whileTap={press} onClick={() => go('admin')} className="mt-4 flex h-14 w-full items-center gap-3 rounded-[22px] border border-lime/30 bg-lime/10 px-4 text-left text-[15px] font-bold text-lime">
      <Shield className="size-5" /> Админка: афиша и заявки
    </motion.button>
  )
}

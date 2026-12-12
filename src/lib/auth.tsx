import type { Session } from '@supabase/supabase-js'
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { supabase } from './supabase'

export type Profile = { id: string; name: string | null; phone: string | null; is_admin: boolean }

type Auth = {
  session: Session | null
  profile: Profile | null
  email: string | null
  ready: boolean
  signIn: (email: string) => Promise<string | null>
  signOut: () => Promise<void>
  updateProfile: (p: Partial<Pick<Profile, 'name' | 'phone'>>) => Promise<string | null>
}

const Ctx = createContext<Auth | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [ready, setReady] = useState(!supabase)

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setReady(true)
    })
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  const uid = session?.user.id
  useEffect(() => {
    if (!supabase || !uid) {
      setProfile(null)
      return
    }
    supabase
      .from('profiles')
      .select('id,name,phone,is_admin')
      .eq('id', uid)
      .maybeSingle()
      .then(({ data }) => setProfile(data as Profile | null))
  }, [uid])

  const signIn = useCallback(async (email: string) => {
    if (!supabase) return 'Сервер не подключён'
    const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: window.location.origin } })
    return error ? error.message : null
  }, [])

  const signOut = useCallback(async () => {
    await supabase?.auth.signOut()
  }, [])

  const updateProfile = useCallback(
    async (p: Partial<Pick<Profile, 'name' | 'phone'>>) => {
      if (!supabase || !uid) return 'Нужно войти'
      const { error } = await supabase.from('profiles').update(p).eq('id', uid)
      if (!error) setProfile((old) => (old ? { ...old, ...p } : old))
      return error ? error.message : null
    },
    [uid],
  )

  return (
    <Ctx.Provider value={{ session, profile, email: session?.user.email ?? null, ready, signIn, signOut, updateProfile }}>
      {children}
    </Ctx.Provider>
  )
}

export function useAuth() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useAuth outside AuthProvider')
  return v
}

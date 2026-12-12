import { createClient, type SupabaseClient } from '@supabase/supabase-js'

// The project URL and publishable key are public by design (they ship to every browser);
// access is enforced by the row-level security rules in supabase/schema.sql.
// Env vars override them, e.g. for a staging project.
const DEFAULT_URL = 'https://xyiujcmepuwwmaergddz.supabase.co'
const DEFAULT_KEY = 'sb_publishable_qZRcLKvUOEf9EZOeiWFTKw_I-JPxOda'

const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined) || DEFAULT_URL
const key = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) || DEFAULT_KEY

/** Null when no project is configured: the app then runs in demo mode. */
export const supabase: SupabaseClient | null = url && key ? createClient(url, key) : null
export const hasBackend = supabase !== null

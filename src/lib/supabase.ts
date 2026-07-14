import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

/** true quando as credenciais do Supabase estão presentes no ambiente. */
export const isSupabaseConfigured = Boolean(url && anonKey)

/** Modo demonstração explícito (usa dados mock mesmo com Supabase configurado). */
export const useMock =
  import.meta.env.VITE_USE_MOCK === 'true' || !isSupabaseConfigured

/**
 * Cliente Supabase. É `null` quando as credenciais não estão configuradas —
 * nesse caso os hooks caem no dataset de demonstração (ver `lib/mock.ts`).
 */
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url as string, anonKey as string)
  : null

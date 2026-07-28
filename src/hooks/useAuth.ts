import { useEffect, useState, useCallback } from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'

/**
 * Hook de autenticação. Encapsula Supabase Auth (email+senha) e expõe
 * sessão reativa. Quando o Supabase não está configurado (modo mock),
 * retorna uma sessão fictícia para o RequireAuth deixar o app passar.
 */
export function useAuth() {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!supabase) {
      setLoading(false)
      return
    }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_ev, s) => {
      setSession(s)
    })
    return () => sub.subscription.unsubscribe()
  }, [])

  const signIn = useCallback(async (email: string, senha: string) => {
    if (!supabase) throw new Error('Supabase não configurado')
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password: senha,
    })
    if (error) throw error
  }, [])

  const signUp = useCallback(
    async (
      email: string,
      senha: string,
      nome: string,
      especialidade_id: string | null,
    ) => {
      if (!supabase) throw new Error('Supabase não configurado')
      const { error } = await supabase.auth.signUp({
        email,
        password: senha,
        options: { data: { nome, especialidade_id } },
      })
      if (error) throw error
    },
    [],
  )

  const signOut = useCallback(async () => {
    if (!supabase) return
    await supabase.auth.signOut()
  }, [])

  const user: User | null = session?.user ?? null

  return { session, user, loading, signIn, signUp, signOut }
}

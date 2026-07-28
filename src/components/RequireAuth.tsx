import { Navigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { useMock } from '@/lib/supabase'

/**
 * Bloqueia a UI enquanto o usuário não estiver logado. Em modo mock
 * (Supabase não configurado ou VITE_USE_MOCK=true) libera passagem —
 * a demo local não precisa de auth.
 */
export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { session, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-muted-foreground">
        Carregando…
      </div>
    )
  }

  if (!useMock && !session) {
    return <Navigate to="/auth" replace />
  }

  return <>{children}</>
}

import { Activity, LogOut } from 'lucide-react'
import { Badge } from '@astryxdesign/core/Badge'
import { useMock } from '@/lib/supabase'
import { useAuth } from '@/hooks/useAuth'
import { useProfile } from '@/hooks/useCurareData'

export function Header() {
  const { user, signOut } = useAuth()
  const profileQ = useProfile(user?.id)
  const profile = profileQ.data

  return (
    <header className="sticky top-0 z-10 border-b bg-card">
      <div className="container flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Activity className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <div className="flex items-center gap-2">
              <span className="text-lg font-semibold tracking-tight text-foreground">
                Curae
              </span>
              {useMock && <Badge variant="info" label="modo demonstração" />}
            </div>
            <span className="text-xs text-muted-foreground">
              Radar de atualização médica
            </span>
          </div>
        </div>

        {(profile || user) && (
          <div className="flex items-center gap-3">
            <div className="hidden text-right leading-tight sm:block">
              <div className="text-sm font-medium text-foreground">
                {profile?.nome ?? user?.email}
              </div>
              {profile?.especialidade_nome && (
                <div className="text-xs text-muted-foreground">
                  {profile.especialidade_nome}
                </div>
              )}
            </div>
            {!useMock && (
              <button
                type="button"
                onClick={() => signOut()}
                className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-card px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                title="Sair"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Sair</span>
              </button>
            )}
          </div>
        )}
      </div>
    </header>
  )
}

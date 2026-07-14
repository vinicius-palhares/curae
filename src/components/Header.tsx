import { Activity } from 'lucide-react'
import { Badge } from '@astryxdesign/core/Badge'
import { useMock } from '@/lib/supabase'

export function Header() {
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
      </div>
    </header>
  )
}

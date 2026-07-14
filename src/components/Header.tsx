import { Activity, Moon, Sun } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useTheme } from '@/hooks/useTheme'
import { useMock } from '@/lib/supabase'

export function Header() {
  const { theme, toggle } = useTheme()

  return (
    <header className="sticky top-0 z-10 border-b bg-card/70 backdrop-blur">
      <div className="container flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Activity className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <div className="flex items-center gap-2">
              <span className="text-lg font-semibold tracking-tight">Curae</span>
              {useMock && <Badge variant="accent">modo demonstração</Badge>}
            </div>
            <span className="text-xs text-muted-foreground">
              Radar de atualização médica
            </span>
          </div>
        </div>

        <Button
          variant="ghost"
          size="icon"
          onClick={toggle}
          aria-label="Alternar tema"
        >
          {theme === 'dark' ? (
            <Sun className="h-5 w-5" />
          ) : (
            <Moon className="h-5 w-5" />
          )}
        </Button>
      </div>
    </header>
  )
}

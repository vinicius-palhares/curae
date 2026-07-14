import { cn } from '@/lib/utils'
import type { Topico } from '@/types/domain'

export function TopicoFilter({
  topicos,
  value,
  onChange,
}: {
  topicos: Topico[]
  value: string | null
  onChange: (v: string | null) => void
}) {
  const base =
    'rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors'
  const active = 'border-primary bg-primary text-primary-foreground'
  const inactive =
    'border-border bg-background text-muted-foreground hover:bg-accent hover:text-accent-foreground'

  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        onClick={() => onChange(null)}
        className={cn(base, value === null ? active : inactive)}
      >
        Todas as áreas
      </button>
      {topicos.map((t) => (
        <button
          key={t.id}
          type="button"
          onClick={() => onChange(t.id)}
          className={cn(base, value === t.id ? active : inactive)}
        >
          {t.nome}
        </button>
      ))}
    </div>
  )
}

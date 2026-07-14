import { Bell, FileText, Newspaper, RefreshCw } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { formatRelativo } from '@/lib/format'
import type { Kpis } from '@/types/domain'

function buildItems(k: Kpis) {
  return [
    {
      label: 'Artigos monitorados',
      value: String(k.totalArtigos),
      hint: `${k.artigos7d} nos últimos 7 dias`,
      icon: FileText,
    },
    {
      label: 'Notícias captadas',
      value: String(k.totalNoticias),
      hint: `${k.noticias7d} nos últimos 7 dias`,
      icon: Newspaper,
    },
    {
      label: 'Alertas pendentes',
      value: String(k.alertasPendentes),
      hint: 'aguardando envio',
      icon: Bell,
    },
    {
      label: 'Última atualização',
      value: formatRelativo(k.ultimaAtualizacao),
      hint: 'sincronização automática',
      icon: RefreshCw,
    },
  ]
}

export function KpiCards({ kpis, loading }: { kpis: Kpis; loading: boolean }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {buildItems(kpis).map((it) => {
        const Icon = it.icon
        return (
          <Card key={it.label}>
            <CardContent className="flex items-center gap-4 p-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="text-sm text-muted-foreground">{it.label}</div>
                {loading ? (
                  <Skeleton className="mt-1 h-7 w-16" />
                ) : (
                  <div className="truncate text-2xl font-semibold tracking-tight">
                    {it.value}
                  </div>
                )}
                <div className="text-xs text-muted-foreground">{it.hint}</div>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}

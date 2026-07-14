import { Bell, FileText, Newspaper, TrendingUp } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@astryxdesign/core/Badge'
import { EmptyState, ListSkeleton } from '@/components/States'
import { formatRelativo } from '@/lib/format'
import type { Alerta, TipoAlerta } from '@/types/domain'

const iconByTipo: Record<TipoAlerta, LucideIcon> = {
  novo_artigo: FileText,
  nova_noticia: Newspaper,
  volume: TrendingUp,
}

export function AlertasList({
  alertas,
  loading,
}: {
  alertas: Alerta[]
  loading: boolean
}) {
  if (loading) return <ListSkeleton rows={3} />
  if (!alertas.length) return <EmptyState label="Nenhum alerta gerado." />

  return (
    <div className="space-y-3">
      {alertas.map((al) => {
        const Icon = iconByTipo[al.tipo] ?? Bell
        return (
          <Card key={al.id}>
            <CardContent className="flex items-start gap-3 p-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium">{al.titulo}</span>
                  <Badge
                    variant={al.enviado ? 'success' : 'warning'}
                    label={al.enviado ? 'enviado' : 'pendente'}
                  />
                </div>
                {al.descricao && (
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {al.descricao}
                  </p>
                )}
                <div className="mt-1 text-xs text-muted-foreground">
                  {formatRelativo(al.criado_em)}
                </div>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}

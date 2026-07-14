import { ExternalLink } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@astryxdesign/core/Badge'
import { EmptyState, ListSkeleton } from '@/components/States'
import { formatRelativo } from '@/lib/format'
import type { Noticia } from '@/types/domain'

export function NoticiasList({
  noticias,
  loading,
}: {
  noticias: Noticia[]
  loading: boolean
}) {
  if (loading) return <ListSkeleton />
  if (!noticias.length) return <EmptyState label="Nenhuma notícia no período." />

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {noticias.map((n) => (
        <Card
          key={n.id}
          className="transition-colors hover:border-[var(--color-border-emphasized)]"
        >
          <CardContent className="p-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              {n.topico_nome ? (
                <Badge variant="neutral" label={n.topico_nome} />
              ) : (
                <span />
              )}
              <span className="text-xs text-muted-foreground">
                {formatRelativo(n.publicado_em)}
              </span>
            </div>
            <a
              href={n.url}
              target="_blank"
              rel="noreferrer"
              className="group inline-flex items-start gap-1.5 font-medium hover:text-primary"
            >
              <span className="line-clamp-2">{n.titulo}</span>
              <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 opacity-0 transition-opacity group-hover:opacity-100" />
            </a>
            {n.descricao && (
              <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">
                {n.descricao}
              </p>
            )}
            {n.fonte && (
              <div className="mt-2 text-xs font-medium text-muted-foreground">
                {n.fonte}
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

import { ExternalLink } from 'lucide-react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@astryxdesign/core/Badge'
import { EmptyState, ListSkeleton } from '@/components/States'
import { formatData } from '@/lib/format'
import type { Artigo } from '@/types/domain'

export function ArtigosTable({
  artigos,
  loading,
}: {
  artigos: Artigo[]
  loading: boolean
}) {
  if (loading) return <ListSkeleton />
  if (!artigos.length) return <EmptyState label="Nenhum artigo no período." />

  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Artigo</TableHead>
            <TableHead className="hidden md:table-cell">Publicação</TableHead>
            <TableHead className="hidden sm:table-cell">Data</TableHead>
            <TableHead>Área</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {artigos.map((a) => (
            <TableRow key={a.id}>
              <TableCell className="max-w-xl">
                <a
                  href={a.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group inline-flex items-start gap-1.5 font-medium text-foreground hover:text-primary"
                >
                  <span className="line-clamp-2">{a.titulo}</span>
                  <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 opacity-0 transition-opacity group-hover:opacity-100" />
                </a>
                {a.autores && (
                  <div className="mt-0.5 truncate text-xs text-muted-foreground">
                    {a.autores}
                  </div>
                )}
              </TableCell>
              <TableCell className="hidden text-sm text-muted-foreground md:table-cell">
                {a.journal ?? '—'}
              </TableCell>
              <TableCell className="hidden whitespace-nowrap text-sm text-muted-foreground sm:table-cell">
                {formatData(a.publicado_em)}
              </TableCell>
              <TableCell>
                {a.topico_nome ? (
                  <Badge variant="neutral" label={a.topico_nome} />
                ) : null}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

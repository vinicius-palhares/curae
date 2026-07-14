import { format, formatDistanceToNow, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'

/** "14 jul 2026" — data absoluta, curta, em pt-BR. */
export function formatData(iso: string | null | undefined): string {
  if (!iso) return '—'
  try {
    return format(parseISO(iso), 'dd MMM yyyy', { locale: ptBR })
  } catch {
    return '—'
  }
}

/** "há 3 dias" — data relativa ao agora, em pt-BR. */
export function formatRelativo(iso: string | null | undefined): string {
  if (!iso) return '—'
  try {
    return formatDistanceToNow(parseISO(iso), { locale: ptBR, addSuffix: true })
  } catch {
    return '—'
  }
}

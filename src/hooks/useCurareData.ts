import { useQuery } from '@tanstack/react-query'
import { supabase, useMock } from '@/lib/supabase'
import {
  mockAlertas,
  mockArtigos,
  mockNoticias,
  mockTopicos,
} from '@/lib/mock'
import type { Alerta, Artigo, Noticia, Topico } from '@/types/domain'

const ARTIGO_COLS =
  'id,pmid,titulo,resumo,autores,journal,publicado_em,url,topico_id,captured_at,topics(nome)'
const NOTICIA_COLS =
  'id,external_id,titulo,descricao,fonte,publicado_em,url,imagem_url,topico_id,captured_at,topics(nome)'
const ALERTA_COLS =
  'id,tipo,titulo,descricao,ref_url,topico_id,criado_em,enviado,topics(nome)'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function comTopicoNome<T>(rows: any[]): T[] {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return rows.map((r: any) => ({ ...r, topico_nome: r.topics?.nome ?? null }))
}

export function useTopicos() {
  return useQuery({
    queryKey: ['topicos'],
    queryFn: async (): Promise<Topico[]> => {
      if (useMock || !supabase) return mockTopicos
      const { data, error } = await supabase
        .from('topics')
        .select('id,nome,termo_busca,ativo')
        .eq('ativo', true)
        .order('nome')
      if (error) throw error
      return (data ?? []) as Topico[]
    },
  })
}

export function useArtigos(topicoId?: string) {
  return useQuery({
    queryKey: ['artigos', topicoId ?? 'all'],
    queryFn: async (): Promise<Artigo[]> => {
      if (useMock || !supabase) {
        return topicoId
          ? mockArtigos.filter((a) => a.topico_id === topicoId)
          : mockArtigos
      }
      let query = supabase
        .from('pubmed_artigos')
        .select(ARTIGO_COLS)
        .order('publicado_em', { ascending: false })
        .limit(100)
      if (topicoId) query = query.eq('topico_id', topicoId)
      const { data, error } = await query
      if (error) throw error
      return comTopicoNome<Artigo>(data ?? [])
    },
  })
}

export function useNoticias(topicoId?: string) {
  return useQuery({
    queryKey: ['noticias', topicoId ?? 'all'],
    queryFn: async (): Promise<Noticia[]> => {
      if (useMock || !supabase) {
        return topicoId
          ? mockNoticias.filter((n) => n.topico_id === topicoId)
          : mockNoticias
      }
      let query = supabase
        .from('news_mentions')
        .select(NOTICIA_COLS)
        .order('publicado_em', { ascending: false })
        .limit(100)
      if (topicoId) query = query.eq('topico_id', topicoId)
      const { data, error } = await query
      if (error) throw error
      return comTopicoNome<Noticia>(data ?? [])
    },
  })
}

export function useAlertas() {
  return useQuery({
    queryKey: ['alertas'],
    queryFn: async (): Promise<Alerta[]> => {
      if (useMock || !supabase) return mockAlertas
      const { data, error } = await supabase
        .from('alertas')
        .select(ALERTA_COLS)
        .order('criado_em', { ascending: false })
        .limit(50)
      if (error) throw error
      return comTopicoNome<Alerta>(data ?? [])
    },
  })
}

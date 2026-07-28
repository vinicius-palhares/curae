/**
 * Modelo de domínio do Curae. Espelha as tabelas do Supabase
 * (ver `supabase/migrations/0001_init.sql`).
 */

export interface Topico {
  id: string
  nome: string
  /** termo usado nas buscas do PubMed e do NewsData.io */
  termo_busca: string
  ativo: boolean
}

export interface Artigo {
  id: string
  /** PubMed ID — chave natural, evita duplicata */
  pmid: string
  titulo: string
  resumo: string | null
  autores: string | null
  journal: string | null
  publicado_em: string | null
  url: string
  topico_id: string | null
  topico_nome?: string | null
  captured_at: string
}

export interface Noticia {
  id: string
  /** id/URL da notícia na fonte — chave natural, evita duplicata */
  external_id: string
  titulo: string
  descricao: string | null
  fonte: string | null
  publicado_em: string | null
  url: string
  imagem_url: string | null
  topico_id: string | null
  topico_nome?: string | null
  captured_at: string
}

export type TipoAlerta = 'novo_artigo' | 'nova_noticia' | 'volume'

export interface Alerta {
  id: string
  tipo: TipoAlerta
  titulo: string
  descricao: string | null
  ref_url: string | null
  topico_id: string | null
  topico_nome?: string | null
  criado_em: string
  enviado: boolean
}

export interface Especialidade {
  id: string
  nome: string
  /** tópico com ingestão ativa; null quando ainda não há curadoria para essa especialidade */
  topic_id: string | null
}

export interface Profile {
  id: string
  nome: string
  especialidade_id: string | null
  especialidade_nome?: string | null
  /** derivado do join com especialidades; útil pro dashboard filtrar por padrão */
  topic_id?: string | null
}

export interface Kpis {
  totalArtigos: number
  totalNoticias: number
  artigos7d: number
  noticias7d: number
  alertasPendentes: number
  ultimaAtualizacao: string | null
}

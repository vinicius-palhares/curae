// ─────────────────────────────────────────────────────────────
// Curae — Edge Function `ingest`
//
// Recebe lotes de artigos (PubMed) e notícias (NewsData.io) do n8n,
// faz upsert idempotente (chave natural pmid / external_id) e gera
// alertas para o conteúdo NOVO. Espelha o padrão defensivo de upsert
// usado em produção no painel de marketing.
//
// Autenticação: header `x-api-secret` == env INGEST_SECRET.
// Escrita: service_role key (injetada automaticamente pelo Supabase),
// que bypassa o RLS. O frontend (anon) só lê.
//
// Deploy: supabase functions deploy ingest --no-verify-jwt
// Secret: supabase secrets set INGEST_SECRET=<valor>
// ─────────────────────────────────────────────────────────────
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
const INGEST_SECRET = Deno.env.get('INGEST_SECRET') ?? ''

const cors: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-api-secret, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

function json(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...cors, 'Content-Type': 'application/json' },
  })
}

interface ArtigoIn {
  pmid: string
  titulo: string
  resumo?: string | null
  autores?: string | null
  journal?: string | null
  publicado_em?: string | null
  url: string
}

interface NoticiaIn {
  external_id: string
  titulo: string
  descricao?: string | null
  fonte?: string | null
  publicado_em?: string | null
  url: string
  imagem_url?: string | null
}

interface Payload {
  /** id do tópico; alternativamente envie `topico_nome` e a função resolve o id */
  topico_id?: string | null
  topico_nome?: string | null
  artigos?: ArtigoIn[]
  noticias?: NoticiaIn[]
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (req.method !== 'POST') return json({ error: 'method not allowed' }, 405)

  // Autenticação por segredo compartilhado
  const secret = req.headers.get('x-api-secret')
  if (!INGEST_SECRET || secret !== INGEST_SECRET) {
    return json({ error: 'unauthorized' }, 401)
  }

  let body: Payload
  try {
    body = await req.json()
  } catch {
    return json({ error: 'invalid json' }, 400)
  }

  const supabase = createClient(SUPABASE_URL, SERVICE_KEY, {
    auth: { persistSession: false },
  })

  // Resolve o tópico: aceita topico_id direto ou topico_nome (lookup por nome único)
  let topico_id = body.topico_id ?? null
  if (!topico_id && body.topico_nome) {
    const { data: t } = await supabase
      .from('topics')
      .select('id')
      .eq('nome', body.topico_nome)
      .maybeSingle()
    topico_id = t?.id ?? null
  }

  const artigos = Array.isArray(body.artigos) ? body.artigos : []
  const noticias = Array.isArray(body.noticias) ? body.noticias : []

  const alertas: Record<string, unknown>[] = []
  let novosArtigos = 0
  let novasNoticias = 0

  // ── ARTIGOS (upsert por pmid) ──
  const artigoRows = artigos
    .filter((a) => a.pmid && a.titulo && a.url)
    .map((a) => ({
      pmid: String(a.pmid),
      titulo: a.titulo,
      resumo: a.resumo ?? null,
      autores: a.autores ?? null,
      journal: a.journal ?? null,
      publicado_em: a.publicado_em ?? null,
      url: a.url,
      topico_id,
    }))

  if (artigoRows.length) {
    const pmids = artigoRows.map((a) => a.pmid)
    const { data: existentes } = await supabase
      .from('pubmed_artigos')
      .select('pmid')
      .in('pmid', pmids)
    const jaTem = new Set((existentes ?? []).map((r) => r.pmid as string))

    const { error } = await supabase
      .from('pubmed_artigos')
      .upsert(artigoRows, { onConflict: 'pmid' })
    if (error) return json({ error: `upsert artigos: ${error.message}` }, 500)

    for (const a of artigoRows) {
      if (!jaTem.has(a.pmid)) {
        novosArtigos++
        alertas.push({
          tipo: 'novo_artigo',
          titulo: `Novo artigo: ${a.titulo.slice(0, 140)}`,
          descricao: a.journal,
          ref_url: a.url,
          topico_id,
        })
      }
    }
  }

  // ── NOTÍCIAS (upsert por external_id) ──
  const noticiaRows = noticias
    .filter((n) => n.external_id && n.titulo && n.url)
    .map((n) => ({
      external_id: String(n.external_id),
      titulo: n.titulo,
      descricao: n.descricao ?? null,
      fonte: n.fonte ?? null,
      publicado_em: n.publicado_em ?? null,
      url: n.url,
      imagem_url: n.imagem_url ?? null,
      topico_id,
    }))

  if (noticiaRows.length) {
    const ids = noticiaRows.map((n) => n.external_id)
    const { data: existentes } = await supabase
      .from('news_mentions')
      .select('external_id')
      .in('external_id', ids)
    const jaTem = new Set((existentes ?? []).map((r) => r.external_id as string))

    const { error } = await supabase
      .from('news_mentions')
      .upsert(noticiaRows, { onConflict: 'external_id' })
    if (error) return json({ error: `upsert noticias: ${error.message}` }, 500)

    for (const n of noticiaRows) {
      if (!jaTem.has(n.external_id)) {
        novasNoticias++
        alertas.push({
          tipo: 'nova_noticia',
          titulo: `Nova notícia: ${n.titulo.slice(0, 140)}`,
          descricao: n.fonte,
          ref_url: n.url,
          topico_id,
        })
      }
    }
  }

  // ── Alerta de volume: pico de publicações numa mesma sincronização ──
  if (novosArtigos >= 5) {
    alertas.push({
      tipo: 'volume',
      titulo: 'Pico de publicações científicas',
      descricao: `${novosArtigos} artigos novos nesta sincronização — acima do normal.`,
      ref_url: null,
      topico_id,
    })
  }

  if (alertas.length) {
    const { error } = await supabase.from('alertas').insert(alertas)
    if (error) return json({ error: `insert alertas: ${error.message}` }, 500)
  }

  return json({
    ok: true,
    artigos_recebidos: artigos.length,
    noticias_recebidas: noticias.length,
    novos_artigos: novosArtigos,
    novas_noticias: novasNoticias,
    alertas_criados: alertas.length,
  })
})

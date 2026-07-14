-- ─────────────────────────────────────────────────────────────
-- Curae — schema inicial
-- Central de atualização médica: artigos (PubMed) + notícias (NewsData.io)
-- + alertas gerados automaticamente pela edge function `ingest`.
--
-- Modelo de segurança:
--   • RLS ligado em todas as tabelas.
--   • anon (frontend) só LÊ (select). Nenhuma policy de insert/update/delete.
--   • Escrita acontece exclusivamente pela edge function `ingest`, que usa a
--     service_role key (bypassa RLS) e é protegida por header `x-api-secret`.
-- ─────────────────────────────────────────────────────────────

-- Tópicos monitorados (especialidades / termos de busca)
create table if not exists public.topics (
  id          uuid primary key default gen_random_uuid(),
  nome        text not null unique,
  termo_busca text not null,           -- query usada no PubMed e no NewsData.io
  ativo       boolean not null default true,
  created_at  timestamptz not null default now()
);

-- Artigos científicos (PubMed / NCBI E-utilities)
create table if not exists public.pubmed_artigos (
  id           uuid primary key default gen_random_uuid(),
  pmid         text not null unique,   -- PubMed ID: chave natural, evita duplicata
  titulo       text not null,
  resumo       text,
  autores      text,
  journal      text,
  publicado_em date,
  url          text not null,
  topico_id    uuid references public.topics(id) on delete set null,
  captured_at  timestamptz not null default now()
);

-- Notícias (NewsData.io)
create table if not exists public.news_mentions (
  id           uuid primary key default gen_random_uuid(),
  external_id  text not null unique,   -- id/URL na fonte: chave natural, evita duplicata
  titulo       text not null,
  descricao    text,
  fonte        text,
  publicado_em timestamptz,
  url          text not null,
  imagem_url   text,
  topico_id    uuid references public.topics(id) on delete set null,
  captured_at  timestamptz not null default now()
);

-- Alertas gerados quando entra conteúdo novo relevante
create table if not exists public.alertas (
  id         uuid primary key default gen_random_uuid(),
  tipo       text not null check (tipo in ('novo_artigo','nova_noticia','volume')),
  titulo     text not null,
  descricao  text,
  ref_url    text,
  topico_id  uuid references public.topics(id) on delete set null,
  criado_em  timestamptz not null default now(),
  enviado    boolean not null default false,
  enviado_em timestamptz
);

-- Índices para ordenação/filtro do dashboard
create index if not exists idx_artigos_publicado on public.pubmed_artigos (publicado_em desc);
create index if not exists idx_artigos_topico    on public.pubmed_artigos (topico_id);
create index if not exists idx_news_publicado    on public.news_mentions (publicado_em desc);
create index if not exists idx_news_topico       on public.news_mentions (topico_id);
create index if not exists idx_alertas_criado    on public.alertas (criado_em desc);

-- ── RLS: leitura pública, escrita só via service_role (edge function) ──
alter table public.topics         enable row level security;
alter table public.pubmed_artigos enable row level security;
alter table public.news_mentions  enable row level security;
alter table public.alertas        enable row level security;

drop policy if exists "leitura publica topics"   on public.topics;
drop policy if exists "leitura publica artigos"  on public.pubmed_artigos;
drop policy if exists "leitura publica noticias" on public.news_mentions;
drop policy if exists "leitura publica alertas"  on public.alertas;

create policy "leitura publica topics"   on public.topics         for select using (true);
create policy "leitura publica artigos"  on public.pubmed_artigos for select using (true);
create policy "leitura publica noticias" on public.news_mentions  for select using (true);
create policy "leitura publica alertas"  on public.alertas        for select using (true);

-- ── Seed: especialidades monitoradas ──
insert into public.topics (nome, termo_busca, ativo) values
  ('Cardiologia',    'cardiology',              true),
  ('Endocrinologia', 'endocrinology diabetes',  true),
  ('Neurologia',     'neurology stroke',        true)
on conflict (nome) do nothing;

-- ── Seed opcional: algumas linhas de exemplo para o dashboard já mostrar
--    dados reais do Supabase antes do 1º disparo do n8n. O n8n depois faz
--    upsert por pmid/external_id, sem duplicar. ──
insert into public.pubmed_artigos (pmid, titulo, resumo, autores, journal, publicado_em, url, topico_id)
select '40012345',
       'Semaglutide and Cardiovascular Outcomes in Patients Without Diabetes',
       'Ensaio randomizado com 17.604 pacientes mostrou redução de eventos cardiovasculares maiores com semaglutida semanal.',
       'Lincoff AM, Brown-Frandsen K, et al.', 'N Engl J Med', date '2026-07-12',
       'https://pubmed.ncbi.nlm.nih.gov/40012345/', t.id
from public.topics t where t.nome = 'Cardiologia'
on conflict (pmid) do nothing;

insert into public.pubmed_artigos (pmid, titulo, resumo, autores, journal, publicado_em, url, topico_id)
select '40011988',
       'Tirzepatide for the Treatment of Obstructive Sleep Apnea and Obesity',
       'Dois ensaios fase 3 demonstram redução do índice de apneia-hipopneia com tirzepatida em adultos com obesidade.',
       'Malhotra A, Grunstein RR, et al.', 'N Engl J Med', date '2026-07-09',
       'https://pubmed.ncbi.nlm.nih.gov/40011988/', t.id
from public.topics t where t.nome = 'Endocrinologia'
on conflict (pmid) do nothing;

insert into public.news_mentions (external_id, titulo, descricao, fonte, publicado_em, url, topico_id)
select 'news-92355',
       'Sociedade de Cardiologia atualiza diretriz de fibrilação atrial',
       'Novo documento reforça controle precoce do ritmo e uso de anticoagulantes orais diretos.',
       'Portal da Cardiologia', timestamptz '2026-07-12 09:00:00-03',
       'https://example.org/noticias/diretriz-fa', t.id
from public.topics t where t.nome = 'Cardiologia'
on conflict (external_id) do nothing;

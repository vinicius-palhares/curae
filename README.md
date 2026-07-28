# Curae — Radar de atualização médica

> Central inteligente que consolida **evidência científica** e **notícias médicas**
> por especialidade, com **alertas automáticos** — para o médico se manter
> atualizado sem garimpar várias fontes.

Trabalho da disciplina de **Integração de APIs**. Consome duas APIs distintas,
trata e persiste os dados num banco gerenciado e automatiza a curadoria com
alertas de conteúdo novo.

*Curae* — do latim *curae* (cuidados) — evoca **cura**, **cuidado** e **curadoria**.

---

## 1. Problema

O médico precisa se manter atualizado, mas a informação está espalhada (bases
científicas, portais de notícia, sociedades) e o volume é grande demais para
acompanhar manualmente. O resultado é sobrecarga e desatualização.

**Curae** resolve isso consolidando, num só lugar, os artigos e notícias novos
das especialidades escolhidas, e avisando quando surge algo relevante.

## 2. Arquitetura

```
 ┌──────────────────────┐        ┌──────────────────────────────┐
 │  PubMed / NCBI        │        │  NewsData.io                 │
 │  E-utilities (API key)│        │  (API key)                   │
 └──────────┬───────────┘        └──────────────┬───────────────┘
            │  artigos                            │  notícias
            └───────────────┬─────────────────────┘
                            ▼
                 ┌────────────────────┐   agenda (cron diário)
                 │  n8n (self-hosted) │◄──────────────
                 │  orquestração +    │
                 │  transformação     │
                 └─────────┬──────────┘
                           │  POST  (header x-api-secret)
                           ▼
                 ┌────────────────────┐
                 │  Supabase           │
                 │  Edge Function      │  upsert idempotente
                 │  `ingest`           │  + geração de alertas
                 └─────────┬──────────┘
                           ▼
                 ┌────────────────────┐        ┌───────────────────┐
                 │  Supabase Postgres  │◄──────►│  Dashboard React   │
                 │  (RLS: leitura pub) │ anon   │  (Vite + Astryx)   │
                 └────────────────────┘  read  └───────────────────┘
                           │
                           └─► alerta (Telegram/e-mail) quando há conteúdo novo
```

## 3. APIs utilizadas (e por quê)

| API | Papel | Autenticação | Por que |
|---|---|---|---|
| **PubMed / NCBI E-utilities** | artigos científicos por especialidade | API key (opcional, eleva o rate limit de 3→10 req/s) | Base pública gratuita da maior biblioteca médica do mundo (NIH); dado confiável, sem PII |
| **NewsData.io** | notícias da área de saúde | API key | Free tier generoso, busca por keyword em pt-BR, retorno JSON |

São **serviços distintos** (bases científicas × imprensa) — cobrem duas facetas
da atualização médica.

## 4. Stack

- **Frontend:** Vite + React + TypeScript, [Astryx](https://astryx.atmeta.com) (design system) em light mode, Recharts, TanStack Query
- **Banco / backend:** Supabase (Postgres + Edge Function em Deno) — BaaS
- **Automação / integração:** n8n (self-hosted) — camada no-code de orquestração
- **APIs externas:** PubMed E-utilities, NewsData.io

## 5. Fluxo de integração

1. O **n8n** dispara por agenda (cron diário).
2. Lê as especialidades ativas no Supabase (`topics`).
3. Para cada especialidade, consulta **PubMed** (`esearch` → `esummary`) e **NewsData.io**.
4. Normaliza os dados (dedup por `pmid` / `external_id`, parse de datas).
5. Envia o lote via `POST` para a Edge Function **`ingest`** (header `x-api-secret`).
6. A `ingest` faz **upsert idempotente** e cria **alertas** para o conteúdo novo.
7. O **dashboard** lê as tabelas (chave `anon`, somente leitura) e mostra KPIs,
   gráfico de volume, artigos, notícias e alertas.
8. Havendo conteúdo novo, o n8n dispara um **alerta** (Telegram/e-mail).

## 6. Como rodar (frontend)

```bash
npm install
cp .env.example .env    # deixe VITE_USE_MOCK=true para rodar sem backend
npm run dev             # http://localhost:5173
```

Sem chaves configuradas, o app roda em **modo demonstração** (dados de exemplo),
útil para desenvolvimento e para gravar o vídeo antes do backend estar no ar.

## 7. Setup do backend

### 7.1 Supabase

1. Crie um projeto novo em [supabase.com](https://supabase.com) (free tier).
2. No **SQL Editor**, rode em ordem:
   - [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql) — tabelas de conteúdo, RLS, seed dos 3 tópicos ativos.
   - [`supabase/migrations/0002_auth_profiles.sql`](supabase/migrations/0002_auth_profiles.sql) — catálogo com **55 especialidades reconhecidas pelo CFM**, tabela `profiles` (1:1 com `auth.users`) e trigger que popula o profile no signup.
3. Em **Authentication → Providers**, deixe o **Email** habilitado. Para agilizar a demo, desligue "Confirm email" em *Authentication → Sign In / Providers → Email* (o cadastro já entra logado).
4. Em **Settings → API**, copie a *Project URL* e a *anon key* para o `.env`:
   ```
   VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
   VITE_SUPABASE_ANON_KEY=...
   VITE_USE_MOCK=false
   ```
5. Deploy da Edge Function (Supabase CLI):
   ```bash
   supabase login
   supabase link --project-ref SEU-REF
   supabase functions deploy ingest --no-verify-jwt
   supabase secrets set INGEST_SECRET=<um-segredo-forte>
   ```
   `--no-verify-jwt` porque a `ingest` se autentica pelo header `x-api-secret`,
   não por JWT do Supabase.

### 7.2 n8n

1. Importe o workflow `n8n/curae-sync.json` numa pasta/projeto pessoal.
2. Configure as credenciais: API key do PubMed, API key do NewsData.io,
   a URL do projeto Supabase e o `INGEST_SECRET`.
3. (Opcional) configure o canal de alerta (Telegram/e-mail).
4. **Bootstrap** — rode manualmente uma vez para cada tópico ativo
   (Cardiologia, Endocrinologia, Neurologia) usando "Test workflow" no
   editor. Isso popula o banco antes de deixar no agendamento diário. A
   `ingest` faz upsert por `pmid`/`external_id`, então rodar de novo não
   duplica.

## 7.3 Autenticação e especialidades

- O app exige **cadastro** (email + senha) — sem sessão, `/` redireciona
  para `/auth`. No cadastro o usuário escolhe **sua especialidade** entre
  as 55 reconhecidas pelo CFM.
- Se a especialidade tiver curadoria ativa (Cardio, Endo, Neuro), o
  dashboard já abre **filtrado** nela. Caso contrário, aparece um aviso
  explicando e o usuário navega em "Todas as áreas".
- Para conectar uma especialidade nova a um tópico depois de criar a
  ingestão correspondente, basta um `UPDATE especialidades SET topic_id = ...`.

## 8. Variáveis de ambiente

Ver [`.env.example`](.env.example). Segredos **nunca** vão para o front:
a `anon key` só lê (RLS), e a escrita passa pela Edge Function protegida por
`x-api-secret` (segredo guardado no n8n e no Supabase).

## 9. Segurança, LGPD e governança

- Dados **públicos e sem PII** (literatura científica + notícias). Não se
  armazena dado pessoal de pacientes nem de comentaristas → **minimização**.
- **RLS** ligado: o frontend (anon) só lê; escrita exclusiva via Edge Function.
- Segredos fora do cliente; chaves de API guardadas como credenciais do n8n /
  secrets do Supabase.
- Respeito aos **Termos de Uso** e rate limits das APIs (parâmetros `tool`/`email`
  no PubMed, cota do NewsData.io).

Discussão completa em [`docs/PARTE_TEORICA.md`](docs/PARTE_TEORICA.md).

## 10. Prints

_(adicionar screenshots do dashboard aqui — visão geral, abas de artigos/notícias/alertas, e um print do workflow n8n)_

---

Projeto acadêmico. Autor: Vinícius Palhares.

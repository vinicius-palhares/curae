# Curae — Parte Teórica

**Disciplina:** Integração de APIs · **Autor:** Vinícius Palhares

Documento de análise e discussão do projeto **Curae**, uma central inteligente
que integra APIs para consolidar a atualização científica e jornalística da área
médica e automatizar a curadoria de conteúdo relevante.

---

## 1. Contextualização do problema

A medicina é uma das áreas de conhecimento que mais produz informação nova. Só o
PubMed indexa mais de um milhão de artigos por ano, aos quais se somam diretrizes
de sociedades, notas regulatórias e cobertura jornalística. Para o médico, manter-se
atualizado deixou de ser uma questão de esforço e virou uma questão de **triagem**:
a informação existe, é pública e é abundante — mas está **dispersa** em portais
distintos e chega num **volume** impossível de acompanhar manualmente.

O efeito prático é duplo: sobrecarga (tempo gasto conferindo várias fontes) e
desatualização (o que é relevante se perde no ruído). É o mesmo problema descrito
no enunciado — dados úteis presos em sistemas que não conversam entre si — aplicado
à rotina de quem precisa decidir com base na melhor evidência disponível.

## 2. Descrição da solução proposta

O **Curae** é uma central que monitora as especialidades de interesse do médico e,
de forma automática e periódica:

1. **consulta** duas fontes distintas (uma científica, uma jornalística);
2. **consolida** os resultados num único banco de dados;
3. **apresenta** tudo num painel organizado (KPIs, volume por dia, listas por
   especialidade);
4. **alerta** quando surge conteúdo novo relevante.

O usuário final é o **médico** — o painel troca "abrir cinco sites todo dia" por
"olhar um lugar só, e ser avisado quando importar". O escopo entregue é um
protótipo funcional com especialidades configuráveis; a evolução natural seria a
personalização por usuário (login e assinatura de tópicos por médico).

## 3. APIs utilizadas e justificativa

| API | Função no Curae | Autenticação | Justificativa |
|---|---|---|---|
| **PubMed / NCBI E-utilities** | busca de artigos científicos por especialidade (`esearch` + `esummary`) | API key opcional (eleva o limite de 3 → 10 req/s) | Mantida pela National Library of Medicine (NIH). É a maior base de literatura biomédica do mundo, **pública e gratuita**, com dados estruturados e **sem dados pessoais**. Dá autoridade científica à solução. |
| **NewsData.io** | busca de notícias de saúde por keyword | API key | Free tier adequado a um protótipo, busca por termo em português/Brasil e retorno em JSON. Cobre a faceta "imprensa/divulgação", complementar à científica. |

As duas foram escolhidas por serem **serviços distintos e complementares**:
literatura revisada por pares (PubMed) e cobertura jornalística (NewsData.io).
Juntas, dão uma visão mais completa do que é novo numa especialidade do que
qualquer uma isoladamente. Ambas são gratuitas e não expõem dados sensíveis, o
que simplifica a conformidade e permite publicar o projeto como portfólio.

## 4. Fluxo de integração entre os sistemas

A orquestração fica no **n8n (self-hosted)**, que funciona como a camada de
integração no-code:

1. Um **gatilho de agenda** (cron diário) inicia o fluxo.
2. O n8n lê as especialidades ativas no Supabase (tabela `topics`).
3. Para cada especialidade, chama **PubMed** (`esearch` para achar os PMIDs,
   depois `esummary` para os metadados) e **NewsData.io** (notícias do termo).
4. Um passo de **transformação** normaliza os dois formatos num modelo comum,
   deduplicando por chave natural (`pmid` para artigos, `external_id` para
   notícias) e tratando datas e campos ausentes.
5. O lote normalizado é enviado por `POST` a uma **Edge Function** do Supabase
   (`ingest`), autenticada por um segredo compartilhado (`x-api-secret`).
6. A `ingest` faz **upsert idempotente** (não duplica) e, para cada item inédito,
   cria um **alerta** — este é o passo de **automação** que gera valor a partir
   dos dados integrados.
7. O **dashboard** (React) lê as tabelas com a chave pública `anon`, apenas em
   leitura, e apresenta os dados.
8. Havendo conteúdo novo, o n8n dispara uma **notificação** (Telegram/e-mail).

Desacoplamento importante: as fontes (PubMed/NewsData) não sabem do banco, e o
banco não sabe das fontes — o n8n medeia, e a Edge Function é o único ponto de
escrita. Isso concentra validação, autenticação e regras num lugar só.

## 5. Estratégia de autenticação e segurança

A solução tem **três fronteiras de confiança**, cada uma com seu mecanismo:

- **Curae → APIs externas:** autenticação por **API key** (PubMed e NewsData.io),
  guardadas como **credenciais do n8n**, nunca no código nem no navegador.
- **n8n → Supabase (escrita):** a Edge Function `ingest` exige o header
  **`x-api-secret`**, comparado a um segredo guardado nos *secrets* do Supabase.
  Requisição sem o segredo correto recebe `401`. A função usa a `service_role`
  key (que ignora o RLS) internamente, mas essa chave **nunca** sai do servidor.
- **Navegador → Supabase (leitura):** o frontend usa apenas a chave **`anon`**,
  e o **Row Level Security (RLS)** garante que ela **só lê** — não há política de
  escrita para o `anon`. Ou seja, mesmo exposta no cliente (como toda chave anon
  é), ela não permite alterar dados.

Boas práticas adotadas: segredos fora do cliente e fora do versionamento
(`.env` no `.gitignore`); menor privilégio (o front só lê); um único ponto de
escrita auditável; e validação/saneamento das entradas na Edge Function antes de
persistir.

## 6. Armazenamento e manipulação dos dados

Os dados ficam no **Supabase (PostgreSQL gerenciado)**, tratado aqui como um
**Backend-as-a-Service**: as tabelas são provisionadas por SQL versionado
(`supabase/migrations/`) e a API REST é gerada automaticamente — sem servidor
próprio para manter. O modelo tem quatro tabelas:

- `topics` — especialidades monitoradas (nome + termo de busca);
- `pubmed_artigos` — artigos, com `pmid` **único** (chave natural anti-duplicata);
- `news_mentions` — notícias, com `external_id` **único**;
- `alertas` — alertas gerados pela automação.

**Manipulação:** a normalização (unificar os dois formatos de origem, deduplicar,
tratar datas e campos nulos) acontece no n8n e na Edge Function. A persistência
usa **upsert por chave natural**, o que torna o fluxo **idempotente** — rodar de
novo não gera duplicatas, só atualiza. Índices em `publicado_em` e `topico_id`
sustentam a ordenação e o filtro do painel. No frontend, os KPIs (volume, últimos
7 dias, alertas pendentes) são **derivados em tempo de leitura**, mantendo o banco
simples.

## 7. LGPD, ética e governança das integrações

- **Minimização e ausência de PII:** o Curae trabalha só com dado **público** —
  literatura científica e notícias. **Não** coleta nem armazena dado pessoal de
  pacientes; e não guarda dado pessoal de terceiros que apareça nas fontes (ex.:
  autores de comentários) — o foco é o conteúdo (título, resumo, veículo, link),
  não pessoas. Isso alinha o projeto ao princípio de **minimização** da LGPD.
- **Base legal e finalidade:** como não há tratamento de dado pessoal de titulares,
  o projeto fica fora do núcleo mais sensível da LGPD; ainda assim, adota-se
  **finalidade específica** (curadoria de atualização médica) e **transparência**
  (fontes sempre creditadas, com link para o original).
- **Ética e propriedade:** o Curae **não reproduz** artigos na íntegra — mostra
  metadados e resumo e **remete à fonte** (PubMed/veículo), respeitando direito
  autoral e dando o crédito devido. Não se apresenta como fonte primária nem
  substitui a leitura do artigo original.
- **Governança das integrações:** respeito aos **Termos de Uso** e limites de
  requisição de cada API (o PubMed pede os parâmetros `tool` e `email` e cargas
  fora do pico; o NewsData.io tem cota diária). O ponto único de escrita
  (Edge Function) e o versionamento do schema facilitam auditoria e rastreio de
  mudanças.

---

### Considerações finais

O Curae demonstra como a integração de APIs transforma dados dispersos em
informação útil: duas fontes públicas, orquestradas por uma camada no-code,
consolidadas num banco gerenciado e devolvidas ao usuário de forma organizada e
**proativa** (alertas). O mesmo padrão — orquestrar, normalizar, persistir com
segurança e automatizar — se aplica a praticamente qualquer problema de
consolidação de sistemas.

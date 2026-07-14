# Curae — Roteiro do Vídeo Pitch (≤ 4 min)

Roteiro cronometrado. Grave a tela (dashboard + Supabase + n8n) narrando por cima.
Publique no YouTube (não listado), Loom ou Drive e confira o link antes de enviar.

**Dica de preparo:** deixe abertos, em abas: (1) o dashboard do Curae, (2) o
Supabase (Table Editor com dados), (3) o workflow no n8n. Se o sync ao vivo
falhar na gravação, rode antes e mostre o resultado já populado.

---

## 0:00 – 0:30 · Problema (gancho)

> "A medicina produz mais de um milhão de artigos por ano. Some a isso notícias,
> diretrizes e regulação — e o médico, que precisa se manter atualizado, se afoga
> em fontes espalhadas. O problema não é falta de informação: é excesso e
> dispersão."

Mostre: várias abas abertas (PubMed, portal de notícias) para ilustrar a dispersão.

## 0:30 – 1:00 · A solução (o que é o Curae)

> "O Curae é uma central que monitora a especialidade do médico, consolida num só
> lugar os artigos novos e as notícias, e avisa quando surge algo relevante.
> *Curae* — de cuidado e curadoria."

Mostre: o dashboard do Curae (visão geral, KPIs, filtro por área).

## 1:00 – 1:45 · Arquitetura e APIs

> "Duas APIs distintas e complementares: o **PubMed**, a maior base científica do
> mundo, para os artigos; e o **NewsData.io** para as notícias. Um workflow no
> **n8n** orquestra tudo por agenda, normaliza os dados e envia para uma **Edge
> Function** no **Supabase**, que grava de forma idempotente e gera os alertas.
> O painel, em React, lê o banco."

Mostre: o diagrama de arquitetura (README §2). Aponte cada caixa enquanto fala.

## 1:45 – 2:45 · Demonstração ao vivo

- Abra o **n8n** e rode o workflow manualmente ("Execute workflow"). Mostre os nós
  ficando verdes: PubMed → NewsData → ingest.
- Volte ao **dashboard** e atualize: os KPIs sobem, novos artigos e notícias
  aparecem nas abas, e a aba **Alertas** mostra os alertas gerados automaticamente.
- Clique num artigo → abre o PubMed (crédito à fonte).
- Filtre por uma especialidade.

> "Um clique dispara a integração ponta a ponta: as APIs são consultadas, os dados
> são consolidados e o painel se atualiza — incluindo os alertas do que é novo."

## 2:45 – 3:20 · Fluxo de integração e segurança

> "O fluxo é: agenda → busca nas duas APIs → normalização com dedup por chave
> natural → gravação idempotente pela Edge Function. Autenticação em cada
> fronteira: API keys guardadas como credenciais no n8n, a Edge Function
> protegida por um segredo, e o painel lendo com uma chave pública que, por RLS,
> **só lê**. Dado é público e sem informação pessoal — LGPD tranquila."

Mostre (rápido): as credenciais no n8n (sem revelar valores) e as policies de RLS no Supabase.

## 3:20 – 3:50 · Desafios

> "Os principais desafios: o PubMed exige duas chamadas encadeadas (buscar IDs, depois
> os metadados); garantir que rodar o sync de novo não duplicasse dados — resolvido
> com upsert por chave natural; e integrar o design system com o Tailwind sem
> conflito de estilos."

## 3:50 – 4:00 · Benefício e fecho

> "O Curae transforma dados dispersos em atualização proativa: menos tempo
> garimpando, menos risco de ficar desatualizado. E o mesmo padrão —
> orquestrar, normalizar, persistir com segurança e automatizar — serve para
> integrar praticamente qualquer conjunto de sistemas."

---

### Checklist antes de gravar
- [ ] Dashboard com dados reais (rodar o sync antes)
- [ ] n8n com as credenciais configuradas (pra demo ao vivo)
- [ ] Aba Alertas com alertas visíveis
- [ ] Áudio testado; tela em 1080p
- [ ] Link do vídeo acessível (não listado ≠ privado)

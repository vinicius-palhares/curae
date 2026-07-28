-- ─────────────────────────────────────────────────────────────
-- Curae — auth, perfis e catálogo completo de especialidades
--
-- • especialidades: catálogo canônico (55 especialidades reconhecidas
--   pelo CFM, Resolução 2.221/2018). Cada linha pode opcionalmente
--   apontar para um `topic` — o que o n8n de fato ingere hoje.
-- • profiles: 1:1 com auth.users, guarda nome e especialidade escolhida
--   no cadastro. RLS restringe cada linha ao próprio usuário.
-- • Trigger on_auth_user_created: popula profiles a partir de
--   raw_user_meta_data no signup (padrão canônico do Supabase Auth).
-- ─────────────────────────────────────────────────────────────

-- Catálogo de especialidades (leitura pública para popular o combobox
-- de cadastro; escrita não é exposta a nenhuma role — só via SQL/service_role)
create table if not exists public.especialidades (
  id        uuid primary key default gen_random_uuid(),
  nome      text not null unique,
  topic_id  uuid references public.topics(id) on delete set null
);

alter table public.especialidades enable row level security;

drop policy if exists "leitura publica especialidades" on public.especialidades;
create policy "leitura publica especialidades"
  on public.especialidades for select using (true);

-- Perfil do usuário (1:1 com auth.users)
create table if not exists public.profiles (
  id                uuid primary key references auth.users(id) on delete cascade,
  nome              text not null,
  especialidade_id  uuid references public.especialidades(id) on delete set null,
  created_at        timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "profile select proprio"  on public.profiles;
drop policy if exists "profile insert proprio"  on public.profiles;
drop policy if exists "profile update proprio"  on public.profiles;

create policy "profile select proprio"
  on public.profiles for select
  using (auth.uid() = id);

create policy "profile insert proprio"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "profile update proprio"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Trigger que cria o profile no signup, lendo raw_user_meta_data.
-- O frontend passa { nome, especialidade_id } em options.data no signUp.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_nome text;
  v_esp  uuid;
begin
  v_nome := coalesce(new.raw_user_meta_data->>'nome', split_part(new.email, '@', 1));
  begin
    v_esp := nullif(new.raw_user_meta_data->>'especialidade_id', '')::uuid;
  exception when others then
    v_esp := null;
  end;

  insert into public.profiles (id, nome, especialidade_id)
  values (new.id, v_nome, v_esp)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ── Seed: 55 especialidades reconhecidas pelo CFM (Resolução 2.221/2018) ──
-- topic_id fica nulo por padrão; mapeamos as três que já têm ingestão ativa
-- no update abaixo.
insert into public.especialidades (nome) values
  ('Acupuntura'),
  ('Alergia e Imunologia'),
  ('Anestesiologia'),
  ('Angiologia'),
  ('Cardiologia'),
  ('Cirurgia Cardiovascular'),
  ('Cirurgia da Mão'),
  ('Cirurgia de Cabeça e Pescoço'),
  ('Cirurgia do Aparelho Digestivo'),
  ('Cirurgia Geral'),
  ('Cirurgia Oncológica'),
  ('Cirurgia Pediátrica'),
  ('Cirurgia Plástica'),
  ('Cirurgia Torácica'),
  ('Cirurgia Vascular'),
  ('Clínica Médica'),
  ('Coloproctologia'),
  ('Dermatologia'),
  ('Endocrinologia e Metabologia'),
  ('Endoscopia'),
  ('Gastroenterologia'),
  ('Genética Médica'),
  ('Geriatria'),
  ('Ginecologia e Obstetrícia'),
  ('Hematologia e Hemoterapia'),
  ('Homeopatia'),
  ('Infectologia'),
  ('Mastologia'),
  ('Medicina de Emergência'),
  ('Medicina de Família e Comunidade'),
  ('Medicina do Trabalho'),
  ('Medicina do Tráfego'),
  ('Medicina Esportiva'),
  ('Medicina Física e Reabilitação'),
  ('Medicina Intensiva'),
  ('Medicina Legal e Perícia Médica'),
  ('Medicina Nuclear'),
  ('Medicina Preventiva e Social'),
  ('Nefrologia'),
  ('Neurocirurgia'),
  ('Neurologia'),
  ('Nutrologia'),
  ('Oftalmologia'),
  ('Oncologia Clínica'),
  ('Ortopedia e Traumatologia'),
  ('Otorrinolaringologia'),
  ('Patologia'),
  ('Patologia Clínica / Medicina Laboratorial'),
  ('Pediatria'),
  ('Pneumologia'),
  ('Psiquiatria'),
  ('Radiologia e Diagnóstico por Imagem'),
  ('Radioterapia'),
  ('Reumatologia'),
  ('Urologia')
on conflict (nome) do nothing;

-- Mapeia as 3 especialidades com curadoria ativa para seus topics
update public.especialidades e
   set topic_id = t.id
  from public.topics t
 where (e.nome = 'Cardiologia'                     and t.nome = 'Cardiologia')
    or (e.nome = 'Endocrinologia e Metabologia'    and t.nome = 'Endocrinologia')
    or (e.nome = 'Neurologia'                      and t.nome = 'Neurologia');

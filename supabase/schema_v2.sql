-- Executa APENAS este ficheiro no SQL Editor (a tabela transacoes já existe).

create table if not exists public.categorias (
  id uuid primary key default gen_random_uuid(),
  utilizador_id uuid not null references auth.users (id) on delete cascade,
  nome text not null,
  criado_em timestamptz not null default now(),
  unique (utilizador_id, nome)
);

create table if not exists public.orcamentos (
  id uuid primary key default gen_random_uuid(),
  utilizador_id uuid not null references auth.users (id) on delete cascade,
  categoria text not null,
  limite numeric(12, 2) not null check (limite > 0),
  criado_em timestamptz not null default now(),
  unique (utilizador_id, categoria)
);

create table if not exists public.subscricoes (
  id uuid primary key default gen_random_uuid(),
  utilizador_id uuid not null references auth.users (id) on delete cascade,
  nome text not null,
  valor numeric(12, 2) not null check (valor > 0),
  categoria text not null default 'Subscrições',
  dia_cobranca int not null check (dia_cobranca between 1 and 31),
  ativa boolean not null default true,
  criado_em timestamptz not null default now()
);

create table if not exists public.metas (
  id uuid primary key default gen_random_uuid(),
  utilizador_id uuid not null references auth.users (id) on delete cascade,
  nome text not null,
  objetivo numeric(12, 2) not null check (objetivo > 0),
  atual numeric(12, 2) not null default 0 check (atual >= 0),
  prazo date,
  criado_em timestamptz not null default now()
);

alter table public.categorias enable row level security;
alter table public.orcamentos enable row level security;
alter table public.subscricoes enable row level security;
alter table public.metas enable row level security;

create policy "categorias do utilizador" on public.categorias
  for all using (auth.uid() = utilizador_id) with check (auth.uid() = utilizador_id);
create policy "orcamentos do utilizador" on public.orcamentos
  for all using (auth.uid() = utilizador_id) with check (auth.uid() = utilizador_id);
create policy "subscricoes do utilizador" on public.subscricoes
  for all using (auth.uid() = utilizador_id) with check (auth.uid() = utilizador_id);
create policy "metas do utilizador" on public.metas
  for all using (auth.uid() = utilizador_id) with check (auth.uid() = utilizador_id);

-- Executa APENAS este ficheiro no SQL Editor (depois da v2).

create table if not exists public.definicoes (
  utilizador_id uuid primary key references auth.users (id) on delete cascade,
  dia_inicio int not null default 20 check (dia_inicio between 1 and 28)
);

create table if not exists public.contas (
  id uuid primary key default gen_random_uuid(),
  utilizador_id uuid not null references auth.users (id) on delete cascade,
  nome text not null,
  tipo text not null check (tipo in ('ordem', 'prazo', 'carteira')),
  saldo_inicial numeric(14, 2) not null default 0,
  taxa_juro numeric(6, 3),
  data_vencimento date,
  criado_em timestamptz not null default now()
);

create table if not exists public.dividas (
  id uuid primary key default gen_random_uuid(),
  utilizador_id uuid not null references auth.users (id) on delete cascade,
  nome text not null,
  tipo text not null check (tipo in ('habitacao', 'pessoal', 'cartao', 'outro')),
  valor_inicial numeric(14, 2) not null default 0 check (valor_inicial >= 0),
  prestacao numeric(12, 2),
  taxa_juro numeric(6, 3),
  dia_pagamento int check (dia_pagamento between 1 and 31),
  limite numeric(14, 2),
  criado_em timestamptz not null default now()
);

alter table public.transacoes add column if not exists conta_id uuid references public.contas (id) on delete set null;
alter table public.transacoes add column if not exists divida_id uuid references public.dividas (id) on delete set null;
alter table public.transacoes add column if not exists natureza text not null default 'normal' check (natureza in ('normal', 'transferencia', 'pag_divida'));
alter table public.transacoes add column if not exists no_resumo boolean not null default true;
alter table public.transacoes add column if not exists capital numeric(14, 2);
alter table public.transacoes add column if not exists par_id uuid;

alter table public.definicoes enable row level security;
alter table public.contas enable row level security;
alter table public.dividas enable row level security;

create policy "definicoes do utilizador" on public.definicoes
  for all using (auth.uid() = utilizador_id) with check (auth.uid() = utilizador_id);
create policy "contas do utilizador" on public.contas
  for all using (auth.uid() = utilizador_id) with check (auth.uid() = utilizador_id);
create policy "dividas do utilizador" on public.dividas
  for all using (auth.uid() = utilizador_id) with check (auth.uid() = utilizador_id);

grant select, insert, update, delete on public.definicoes to authenticated;
grant select, insert, update, delete on public.contas to authenticated;
grant select, insert, update, delete on public.dividas to authenticated;
grant select, insert, update, delete on public.definicoes to service_role;
grant select, insert, update, delete on public.contas to service_role;
grant select, insert, update, delete on public.dividas to service_role;

create table if not exists public.transacoes (
  id uuid primary key default gen_random_uuid(),
  utilizador_id uuid not null references auth.users (id) on delete cascade,
  tipo text not null check (tipo in ('despesa', 'receita')),
  valor numeric(12, 2) not null check (valor > 0),
  categoria text not null,
  data date not null,
  descricao text,
  criado_em timestamptz not null default now()
);

alter table public.transacoes enable row level security;

create policy "Cada utilizador ve apenas as suas transacoes"
on public.transacoes for all
using (auth.uid() = utilizador_id)
with check (auth.uid() = utilizador_id);

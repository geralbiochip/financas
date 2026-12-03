-- Executa APENAS este ficheiro no SQL Editor.
alter table public.contas drop constraint if exists contas_tipo_check;
alter table public.contas add constraint contas_tipo_check
  check (tipo in ('ordem', 'prazo', 'carteira', 'refeicao'));

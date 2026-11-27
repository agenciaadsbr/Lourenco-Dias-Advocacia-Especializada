-- Tabela de leads das LPs Lourenço Dias (opção Supabase em config.js)
create table if not exists public.lp_leads (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  area        text not null check (area in ('trabalhista','previdenciario')),
  nome        text not null,
  whatsapp    text not null,
  cta         text,
  utm         jsonb not null default '{}'::jsonb,
  pagina      text,
  referrer    text
);
alter table public.lp_leads enable row level security;
-- O navegador (chave anon) só pode inserir; leitura apenas pelo painel/serviço.
create policy "lp_leads_insert_anon" on public.lp_leads
  for insert to anon with check (area in ('trabalhista','previdenciario'));

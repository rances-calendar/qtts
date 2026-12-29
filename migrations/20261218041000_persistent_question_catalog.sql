create table public.question_catalog (
  id integer primary key check (id = 1),
  entries jsonb not null check (jsonb_typeof(entries) = 'array'),
  updated_at timestamptz not null default now()
);

alter table public.question_catalog enable row level security;
revoke all on public.question_catalog from public, anon, authenticated;
grant select, insert, update on public.question_catalog to service_role;

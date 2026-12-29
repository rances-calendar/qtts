-- Only the QTTs server can read question snapshots or write scores.
create table public.runs (
  id uuid primary key default gen_random_uuid(),
  owner_id text references auth."user"(id) on delete set null,
  snapshot jsonb not null,
  steps jsonb not null,
  position integer not null default 1 check (position >= 1),
  score integer not null default 0 check (score >= 0),
  correct_count integer not null default 0 check (correct_count >= 0),
  hinted boolean not null default false,
  finished boolean not null default false,
  last_result jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index runs_owner_created_idx on public.runs (owner_id, created_at desc);
create index runs_created_idx on public.runs (created_at);
alter table public.runs enable row level security;
revoke all on public.runs from public, anon, authenticated;
grant select, insert, update, delete on public.runs to service_role;

create table public.run_requests (
  run_id uuid not null references public.runs(id) on delete cascade,
  request_id text not null,
  level integer not null,
  response text not null,
  correct boolean not null,
  points integer not null,
  created_at timestamptz not null default now(),
  primary key (run_id, request_id)
);
create index run_requests_created_idx on public.run_requests (created_at);
alter table public.run_requests enable row level security;
revoke all on public.run_requests from public, anon, authenticated;
grant select, insert, update, delete on public.run_requests to service_role;

create table public.request_limits (
  client_key text not null,
  window_start timestamptz not null,
  request_count integer not null default 0,
  primary key (client_key, window_start)
);
alter table public.request_limits enable row level security;
revoke all on public.request_limits from public, anon, authenticated;
grant select, insert, update, delete on public.request_limits to service_role;

create function public.qtts_give_hint(p_run_id uuid)
returns public.runs
language plpgsql
security invoker
set search_path = ''
as $$
declare current_run public.runs%rowtype;
begin
  select * into current_run from public.runs where id = p_run_id for update;
  if not found then return null; end if;
  if not current_run.finished and not current_run.hinted then
    update public.runs set hinted = true, updated_at = now()
      where id = p_run_id returning * into current_run;
  end if;
  return current_run;
end;
$$;
revoke all on function public.qtts_give_hint(uuid) from public, anon, authenticated;
grant execute on function public.qtts_give_hint(uuid) to service_role;

create function public.qtts_answer_run(
  p_run_id uuid,
  p_request_id text,
  p_level integer,
  p_response text,
  p_correct boolean,
  p_correct_answer text
)
returns public.runs
language plpgsql
security invoker
set search_path = ''
as $$
declare current_run public.runs%rowtype;
declare earned integer;
begin
  select * into current_run from public.runs where id = p_run_id for update;
  if not found then return null; end if;
  if current_run.finished or current_run.position <> p_level then return current_run; end if;
  if exists (select 1 from public.run_requests where run_id = p_run_id and request_id = p_request_id) then
    return current_run;
  end if;

  earned := case when not p_correct then 0 when current_run.hinted then 1 else 3 end;
  update public.runs set
    score = score + earned,
    correct_count = correct_count + case when p_correct then 1 else 0 end,
    finished = not p_correct or position >= jsonb_array_length(steps),
    position = case when p_correct and position < jsonb_array_length(steps) then position + 1 else position end,
    hinted = false,
    last_result = jsonb_build_object('correct', p_correct, 'answer', p_correct_answer, 'points', earned, 'level', p_level),
    updated_at = now()
  where id = p_run_id returning * into current_run;

  insert into public.run_requests (run_id, request_id, level, response, correct, points)
    values (p_run_id, p_request_id, p_level, p_response, p_correct, earned);
  return current_run;
end;
$$;
revoke all on function public.qtts_answer_run(uuid,text,integer,text,boolean,text) from public, anon, authenticated;
grant execute on function public.qtts_answer_run(uuid,text,integer,text,boolean,text) to service_role;

create function public.qtts_check_rate(p_client_key text, p_limit integer)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare current_count integer;
declare bucket timestamptz := date_trunc('minute', now());
begin
  insert into public.request_limits (client_key, window_start, request_count)
    values (p_client_key, bucket, 1)
  on conflict (client_key, window_start)
    do update set request_count = public.request_limits.request_count + 1
  returning request_count into current_count;
  return current_count <= p_limit;
end;
$$;
revoke all on function public.qtts_check_rate(text,integer) from public, anon, authenticated;
grant execute on function public.qtts_check_rate(text,integer) to service_role;


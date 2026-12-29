-- Anonymous browser ID supports approximate guest retention; no IP or user agent is stored.
alter table public.runs add column visitor_id uuid;
create index runs_visitor_created_idx on public.runs (visitor_id, created_at desc);

create table public.visitor_days (
  visitor_id uuid not null,
  owner_id text,
  visited_on date not null,
  primary key (visitor_id, visited_on)
);
create index visitor_days_date_idx on public.visitor_days (visited_on);
alter table public.visitor_days enable row level security;
revoke all on public.visitor_days from public, anon, authenticated;
grant select, insert, update on public.visitor_days to service_role;

create function public.qtts_record_visit(p_visitor_id uuid, p_owner_id text)
returns void language sql security invoker set search_path = '' as $$
  insert into public.visitor_days (visitor_id, owner_id, visited_on)
  values (p_visitor_id, p_owner_id, (now() at time zone 'America/Costa_Rica')::date)
  on conflict (visitor_id, visited_on) do update
  set owner_id = coalesce(excluded.owner_id, public.visitor_days.owner_id);
$$;
revoke all on function public.qtts_record_visit(uuid,text) from public, anon, authenticated;
grant execute on function public.qtts_record_visit(uuid,text) to service_role;

create function public.qtts_analytics_dashboard()
returns jsonb language sql stable security invoker set search_path = '' as $$
  with bounds as (
    select (now() at time zone 'America/Costa_Rica')::date as today
  ), people as (
    select distinct visitor_id, owner_id, visited_on from public.visitor_days
  ), first_visit as (
    select visitor_id, min(visited_on) as first_day from people group by visitor_id
  ), days as (
    select generate_series((select today from bounds) - 29, (select today from bounds), interval '1 day')::date as day
  ), daily as (
    select d.day,
      (select count(*) from people p where p.visited_on = d.day) as visitors,
      (select count(*) from people p where p.visited_on = d.day and p.owner_id is not null) as members,
      (select count(*) from public.runs r where (r.created_at at time zone 'America/Costa_Rica')::date = d.day) as runs,
      (select count(*) from public.runs r where (r.created_at at time zone 'America/Costa_Rica')::date = d.day and r.finished) as finished
    from days d
  ), cohorts as (
    select
      count(*) filter (where f.first_day <= (select today from bounds) - 1 and f.first_day >= (select today from bounds) - 30) as eligible_d1,
      count(*) filter (where f.first_day <= (select today from bounds) - 1 and f.first_day >= (select today from bounds) - 30 and exists (select 1 from people p where p.visitor_id = f.visitor_id and p.visited_on = f.first_day + 1)) as returned_d1,
      count(*) filter (where f.first_day <= (select today from bounds) - 7 and f.first_day >= (select today from bounds) - 36) as eligible_d7,
      count(*) filter (where f.first_day <= (select today from bounds) - 7 and f.first_day >= (select today from bounds) - 36 and exists (select 1 from people p where p.visitor_id = f.visitor_id and p.visited_on = f.first_day + 7)) as returned_d7
    from first_visit f
  )
  select jsonb_build_object(
    'daily', (select jsonb_agg(jsonb_build_object('date', day, 'visitors', visitors, 'members', members, 'runs', runs, 'finished', finished) order by day) from daily),
    'totalVisitors', (select count(*) from first_visit),
    'totalRuns', (select count(*) from public.runs),
    'd1', (select jsonb_build_object('eligible', eligible_d1, 'returned', returned_d1) from cohorts),
    'd7', (select jsonb_build_object('eligible', eligible_d7, 'returned', returned_d7) from cohorts)
  );
$$;
revoke all on function public.qtts_analytics_dashboard() from public, anon, authenticated;
grant execute on function public.qtts_analytics_dashboard() to service_role;

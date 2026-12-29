create function public.qtts_analytics_day_detail(p_day date, p_offset integer default 0, p_limit integer default 100)
returns jsonb language sql stable security invoker set search_path = '' as $$
  with visits as (
    select visitor_id, max(owner_id) as owner_id
    from public.visitor_days where visited_on = p_day group by visitor_id
  ), played as (
    select visitor_id, max(owner_id) as owner_id,
      count(*) as runs, count(*) filter (where finished) as finished
    from public.runs
    where (created_at at time zone 'America/Costa_Rica')::date = p_day and visitor_id is not null
    group by visitor_id
  ), people as (
    select coalesce(v.visitor_id, r.visitor_id) as visitor_id,
      coalesce(v.owner_id, r.owner_id) as owner_id,
      coalesce(r.runs, 0) as runs, coalesce(r.finished, 0) as finished,
      v.visitor_id is not null as visited
    from visits v full join played r on r.visitor_id = v.visitor_id
    union all
    select null::uuid, owner_id, count(*), count(*) filter (where finished), false
    from public.runs
    where visitor_id is null and owner_id is not null
      and (created_at at time zone 'America/Costa_Rica')::date = p_day
    group by owner_id
  ), page as (
    select * from people order by runs desc, visitor_id limit least(greatest(p_limit, 1), 100) offset greatest(p_offset, 0)
  )
  select jsonb_build_object(
    'total', (select count(*) from people),
    'unattributedRuns', (select count(*) from public.runs where visitor_id is null and owner_id is null and (created_at at time zone 'America/Costa_Rica')::date = p_day),
    'rows', coalesce((select jsonb_agg(jsonb_build_object('browserId', visitor_id, 'ownerId', owner_id, 'runs', runs, 'finished', finished, 'visited', visited) order by runs desc, visitor_id) from page), '[]'::jsonb)
  );
$$;
revoke all on function public.qtts_analytics_day_detail(date,integer,integer) from public, anon, authenticated;
grant execute on function public.qtts_analytics_day_detail(date,integer,integer) to service_role;

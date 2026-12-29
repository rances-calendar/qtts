-- One namespace for account nicknames and guest publications. The unique indexes
-- arbitrate concurrent reservations; no check-then-insert race across tables.
create table public.ranking_names (
  nickname text not null check (char_length(nickname) between 3 and 30 and nickname = btrim(nickname)),
  owner_id text unique references public.player_profiles(owner_id) on delete cascade,
  run_id uuid unique references public.runs(id) on delete cascade,
  province text,
  check ((owner_id is not null and run_id is null and province is null)
      or (owner_id is null and run_id is not null and province is not null)),
  check (province is null or province in ('San José','Alajuela','Cartago','Heredia','Guanacaste','Puntarenas','Limón'))
);
create unique index ranking_names_unique on public.ranking_names (lower(nickname));
alter table public.ranking_names enable row level security;
revoke all on public.ranking_names from public, anon, authenticated;
grant select, insert, update, delete on public.ranking_names to service_role;

insert into public.ranking_names (nickname, owner_id)
  select nickname, owner_id from public.player_profiles where nickname is not null;

create function public.qtts_reserve_player_nickname()
returns trigger language plpgsql security invoker set search_path = '' as $$
begin
  if new.nickname is null then
    delete from public.ranking_names where owner_id = new.owner_id;
  else
    insert into public.ranking_names (nickname, owner_id) values (new.nickname, new.owner_id)
      on conflict (owner_id) do update set nickname = excluded.nickname;
  end if;
  return new;
end;
$$;
revoke all on function public.qtts_reserve_player_nickname() from public, anon, authenticated;
grant execute on function public.qtts_reserve_player_nickname() to service_role;
create trigger player_nickname_reservation
  after insert or update of nickname on public.player_profiles
  for each row execute function public.qtts_reserve_player_nickname();

create function public.qtts_publish_guest_run(p_run_id uuid, p_nickname text, p_province text)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  current_run public.runs%rowtype;
  published public.ranking_names%rowtype;
begin
  select * into current_run from public.runs where id = p_run_id for update;
  if not found or not current_run.finished or current_run.owner_id is not null then
    raise exception using errcode = 'QG001', message = 'RUN_NOT_PUBLISHABLE';
  end if;

  -- A retried request returns the original publication, even if its input changed.
  select * into published from public.ranking_names where run_id = p_run_id;
  if not found then
    insert into public.ranking_names (run_id, nickname, province)
      values (p_run_id, btrim(p_nickname), p_province) returning * into published;
  end if;
  return jsonb_build_object('nickname', published.nickname, 'province', published.province, 'score', current_run.score);
end;
$$;
revoke all on function public.qtts_publish_guest_run(uuid,text,text) from public, anon, authenticated;
grant execute on function public.qtts_publish_guest_run(uuid,text,text) to service_role;

create or replace function public.qtts_ranking(p_province text default null)
returns jsonb language sql stable security invoker set search_path = public as $$
  with best as (
    select owner_id, max(score) as score from public.runs
    where owner_id is not null and finished group by owner_id
  ), entries as (
    select p.owner_id, p.nickname, p.province, b.score
    from best b join public.player_profiles p on p.owner_id = b.owner_id
    where p.nickname is not null
    union all
    select null::text, n.nickname, n.province, r.score
    from public.ranking_names n join public.runs r on r.id = n.run_id
    where r.finished and r.owner_id is null
  ), ranked as (
    select *, rank() over (order by score desc) as position from entries
    where p_province is null or province = p_province
  )
  select coalesce(jsonb_agg(jsonb_build_object('ownerId', owner_id, 'nickname', nickname, 'province', province, 'score', score, 'position', position)
    order by score desc, nickname), '[]'::jsonb) from ranked;
$$;
revoke all on function public.qtts_ranking(text) from public, anon, authenticated;
grant execute on function public.qtts_ranking(text) to service_role;

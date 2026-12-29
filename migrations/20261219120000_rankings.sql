alter table public.player_profiles add column nickname text, add column province text;
alter table public.player_profiles add constraint player_nickname_format check (nickname is null or (char_length(nickname) between 3 and 30 and nickname = btrim(nickname)));
alter table public.player_profiles add constraint player_province_valid check (province is null or province in ('San José','Alajuela','Cartago','Heredia','Guanacaste','Puntarenas','Limón'));
create unique index player_nickname_unique on public.player_profiles (lower(nickname)) where nickname is not null;
create index runs_rank_idx on public.runs (owner_id, score desc) where finished;

create or replace function public.qtts_ranking(p_province text default null)
returns jsonb language sql stable security definer set search_path = public as $$
  with best as (
    select owner_id, max(score) as score from public.runs
    where owner_id is not null and finished group by owner_id
  ), ranked as (
    select p.owner_id, p.nickname, p.province, b.score,
      rank() over (order by b.score desc) as position
    from best b join public.player_profiles p on p.owner_id = b.owner_id
    where p.nickname is not null and (p_province is null or p.province = p_province)
  )
  select coalesce(jsonb_agg(jsonb_build_object('ownerId', owner_id, 'nickname', nickname, 'province', province, 'score', score, 'position', position)
    order by score desc, nickname), '[]'::jsonb) from ranked;
$$;
revoke all on function public.qtts_ranking(text) from public, anon, authenticated;
grant execute on function public.qtts_ranking(text) to service_role;

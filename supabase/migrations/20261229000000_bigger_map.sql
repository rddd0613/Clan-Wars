alter table public.competition
  add column columns smallint not null default 30,
  add column rows smallint not null default 30,
  add constraint map_fits_original_squares check (
    columns between grid_size and 100 and rows between grid_size and 100
  );

create or replace function public.claim_territory(p_token_hash text, p_clan_id text, p_square integer)
returns text
language plpgsql security definer set search_path = '' as $$
declare
  game public.competition;
  new_participant uuid;
  right_now timestamptz;
begin
  select * into strict game from public.competition for update;
  right_now := clock_timestamp();

  if right_now >= game.ends_at then
    return 'ended';
  end if;

  if exists (select 1 from public.participants where token_hash = p_token_hash) then
    return 'already_voted';
  end if;

  if p_square is null
    or p_square not between 0 and game.columns * game.rows - 1
    or not exists (select 1 from public.clans where id = p_clan_id) then
    return 'invalid';
  end if;

  if exists (select 1 from public.territories where square = p_square) then
    return 'square_taken';
  end if;

  insert into public.participants (token_hash, created_at)
  values (p_token_hash, right_now)
  returning id into new_participant;

  insert into public.territories (square, clan_id, participant_id, claimed_at)
  values (p_square, p_clan_id, new_participant, right_now);

  if game.started_at is null then
    update public.competition
    set started_at = right_now, ends_at = right_now + interval '24 hours'
    where id = game.id;
    return 'started';
  end if;

  return 'claimed';
end;
$$;

create or replace function public.arena_state(p_token_hash text default null)
returns jsonb
language sql volatile security definer set search_path = '' as $$
  select jsonb_build_object(
    'serverNow', round(extract(epoch from t.right_now) * 1000),
    'status', case
      when c.started_at is null then 'waiting'
      when t.right_now < c.ends_at then 'active'
      else 'ended'
    end,
    'startedAt', round(extract(epoch from c.started_at) * 1000),
    'endsAt', round(extract(epoch from c.ends_at) * 1000),
    'gridSize', c.grid_size,
    'columns', c.columns,
    'rows', c.rows,
    'clans', (
      select jsonb_agg(jsonb_build_object('id', id, 'name', name, 'color', color) order by position)
      from public.clans
    ),
    'owners', (
      select coalesce(jsonb_object_agg(square, clan_id), '{}'::jsonb)
      from public.territories
    ),
    'mySquare', (
      select square
      from public.territories
      join public.participants on participants.id = territories.participant_id
      where participants.token_hash = p_token_hash
    )
  )
  from public.competition c
  cross join (select clock_timestamp() as right_now) t;
$$;

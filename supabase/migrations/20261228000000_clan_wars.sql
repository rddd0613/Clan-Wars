create table public.competition (
  id boolean primary key default true check (id),
  grid_size smallint not null default 20 check (grid_size between 1 and 100),
  started_at timestamptz,
  ends_at timestamptz,
  constraint starts_and_ends_together check ((started_at is null) = (ends_at is null)),
  constraint lasts_exactly_24_hours check (ends_at = started_at + interval '24 hours')
);

create table public.clans (
  id text primary key,
  name text not null unique,
  color text not null unique check (color ~ '^#[0-9A-F]{6}$'),
  position smallint not null unique check (position between 1 and 6)
);

create table public.participants (
  id uuid primary key default gen_random_uuid(),
  token_hash text not null unique check (token_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default clock_timestamp()
);

create table public.territories (
  square smallint primary key check (square >= 0),
  clan_id text not null references public.clans (id),
  participant_id uuid not null unique references public.participants (id),
  claimed_at timestamptz not null default clock_timestamp()
);

create index territories_clan_id_idx on public.territories (clan_id);

insert into public.competition default values;

insert into public.clans (id, name, color, position) values
  ('powr', 'POWR', '#EF4444', 1),
  ('falcon', 'FALCON', '#22C55E', 2),
  ('level-one', 'LEVEL ONE', '#F97316', 3),
  ('tu', 'TU', '#991B1B', 4),
  ('lynx', 'LYNX', '#A855F7', 5),
  ('r8', 'R8', '#1D4ED8', 6);

create function public.reject_change() returns trigger
language plpgsql set search_path = '' as $$
begin
  raise exception '% on % is not allowed', tg_op, tg_table_name;
end;
$$;

create trigger start_time_is_final
  before update on public.competition
  for each row when (old.started_at is not null)
  execute function public.reject_change();

create trigger competition_is_permanent
  before delete on public.competition
  for each row execute function public.reject_change();

create trigger clans_are_fixed
  before insert or update or delete on public.clans
  for each row execute function public.reject_change();

create trigger territories_are_permanent
  before update or delete on public.territories
  for each row execute function public.reject_change();

create trigger participants_are_permanent
  before update or delete on public.participants
  for each row execute function public.reject_change();

create function public.claim_territory(p_token_hash text, p_clan_id text, p_square integer)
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
    or p_square not between 0 and game.grid_size * game.grid_size - 1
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

create function public.arena_state(p_token_hash text default null)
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

alter table public.competition enable row level security;
alter table public.clans enable row level security;
alter table public.participants enable row level security;
alter table public.territories enable row level security;

create policy "Anyone can read the competition" on public.competition for select to anon, authenticated using (true);
create policy "Anyone can read the clans" on public.clans for select to anon, authenticated using (true);
create policy "Anyone can read the territories" on public.territories for select to anon, authenticated using (true);

revoke all on public.competition, public.clans, public.participants, public.territories
  from public, anon, authenticated, service_role;
grant select on public.competition, public.clans, public.territories to anon, authenticated;

revoke all on function public.claim_territory(text, text, integer) from public, anon, authenticated;
revoke all on function public.arena_state(text) from public, anon, authenticated;
revoke all on function public.reject_change() from public, anon, authenticated;
grant execute on function public.claim_territory(text, text, integer) to service_role;
grant execute on function public.arena_state(text) to service_role;

alter publication supabase_realtime add table public.competition, public.territories;

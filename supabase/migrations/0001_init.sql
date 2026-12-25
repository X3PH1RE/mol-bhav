-- Players read their own rows. Every write goes through the server, using the functions below.

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  name text,
  home_lang text not null,
  learn_lang text not null
);

create table public.games (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  stall text not null,
  home_lang text not null,
  learn_lang text not null,
  state jsonb not null,
  status text not null default 'open',
  asked int not null,
  paid int,
  helped boolean not null default false,
  last_turn_key uuid,
  last_result jsonb,
  -- The turn being worked on. A claim older than 30 seconds belongs to a request that died.
  pending_key uuid,
  pending_since timestamptz,
  created_at timestamptz not null default now()
);
create index games_by_player on public.games (user_id, created_at desc);

-- One row per phrase per day. helped is false once the phrase was said without help that day.
create table public.phrase_days (
  user_id uuid not null references auth.users on delete cascade,
  lang text not null,
  phrase_id text not null,
  day date not null,
  helped boolean not null,
  primary key (user_id, lang, phrase_id, day)
);

create table public.stickers (
  user_id uuid not null references auth.users on delete cascade,
  sticker text not null,
  lang text not null,
  earned_at timestamptz not null default now(),
  primary key (user_id, sticker, lang)
);

create table public.market_days (
  user_id uuid not null references auth.users on delete cascade,
  day date not null,
  primary key (user_id, day)
);

-- Not tied to auth.users: deleting an account must not hand back the day's allowance.
create table public.usage (
  day date not null,
  user_id uuid not null,
  turns int not null default 0,
  primary key (day, user_id)
);

create table public.challenges (
  code text primary key,
  game_id uuid not null references public.games on delete cascade,
  stall text not null,
  lang text not null,
  ask int not null,
  paid int not null
);
create index challenges_by_game on public.challenges (game_id);

alter table public.profiles enable row level security;
alter table public.games enable row level security;
alter table public.phrase_days enable row level security;
alter table public.stickers enable row level security;
alter table public.market_days enable row level security;
alter table public.usage enable row level security;
alter table public.challenges enable row level security;

create policy "own profile" on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "own games" on public.games for select to authenticated using (user_id = (select auth.uid()));
create policy "own phrases" on public.phrase_days for select to authenticated using (user_id = (select auth.uid()));
create policy "own stickers" on public.stickers for select to authenticated using (user_id = (select auth.uid()));
create policy "own days" on public.market_days for select to authenticated using (user_id = (select auth.uid()));

revoke all on public.profiles, public.games, public.phrase_days, public.stickers, public.market_days, public.usage,
  public.challenges from anon, authenticated;
grant select on public.profiles, public.games, public.phrase_days, public.stickers, public.market_days to authenticated;
grant all on public.profiles, public.games, public.phrase_days, public.stickers, public.market_days, public.usage,
  public.challenges to service_role;

-- The market's day starts at midnight in India, wherever the server is.
create function public.india_today() returns date
language sql stable set search_path = ''
as $$ select (now() at time zone 'Asia/Kolkata')::date $$;

create function public.new_game(p_user uuid, p_stall text, p_home text, p_learn text, p_state jsonb) returns jsonb
language plpgsql set search_path = ''
as $$
declare
  v_id uuid;
begin
  insert into public.profiles (id, home_lang, learn_lang) values (p_user, p_home, p_learn)
    on conflict (id) do update set home_lang = excluded.home_lang, learn_lang = excluded.learn_lang;
  insert into public.market_days (user_id, day) values (p_user, public.india_today()) on conflict do nothing;
  insert into public.games (user_id, stall, home_lang, learn_lang, state, asked)
    values (p_user, p_stall, p_home, p_learn, p_state, (p_state ->> 'ask')::int)
    returning id into v_id;
  return jsonb_build_object('id', v_id);
end $$;

create function public.read_game(p_user uuid, p_game uuid) returns jsonb
language sql stable set search_path = ''
as $$
  select jsonb_build_object('state', state, 'home', home_lang, 'learn', learn_lang)
  from public.games where id = p_game and user_id = p_user
$$;

-- What the player paid in today's latest deal at a stall, or null.
create function public.paid_today(p_user uuid, p_stall text) returns jsonb
language sql stable set search_path = ''
as $$
  select to_jsonb(paid) from public.games
  where user_id = p_user and stall = p_stall and status = 'deal'
    and (created_at at time zone 'Asia/Kolkata')::date = public.india_today()
  order by created_at desc limit 1
$$;

-- Claims a turn. The row lock means two requests for the same game cannot both be told to go.
create function public.start_turn(
  p_user uuid, p_game uuid, p_key uuid, p_spoken boolean, p_player_limit int, p_total_limit int
) returns jsonb
language plpgsql set search_path = ''
as $$
declare
  g public.games;
  v_day date := public.india_today();
begin
  select * into g from public.games where id = p_game and user_id = p_user for update;
  if not found then return jsonb_build_object('status', 'missing'); end if;
  if g.last_turn_key = p_key then return jsonb_build_object('status', 'done', 'result', g.last_result); end if;
  if g.pending_since > now() - interval '30 seconds' then return jsonb_build_object('status', 'busy'); end if;

  if p_spoken then
    if (select coalesce(sum(turns), 0) from public.usage where day = v_day) >= p_total_limit then
      return jsonb_build_object('status', 'limit');
    end if;
    insert into public.usage as u (day, user_id, turns) values (v_day, p_user, 1)
      on conflict (day, user_id) do update set turns = u.turns + 1 where u.turns < p_player_limit;
    if not found then return jsonb_build_object('status', 'limit'); end if;
  end if;

  update public.games set pending_key = p_key, pending_since = now() where id = p_game;
  return jsonb_build_object('status', 'go', 'state', g.state, 'learn', g.learn_lang);
end $$;

-- Saves a claimed turn. Returns false if the claim was lost, and then nothing is saved.
create function public.finish_turn(
  p_game uuid, p_key uuid, p_state jsonb, p_result jsonb, p_phrase text, p_helped boolean
) returns jsonb
language plpgsql set search_path = ''
as $$
declare
  g public.games;
begin
  update public.games set
    state = p_state,
    status = p_state ->> 'status',
    paid = (p_state ->> 'paid')::int,
    helped = helped or p_helped,
    last_turn_key = p_key,
    last_result = p_result,
    pending_key = null,
    pending_since = null
  where id = p_game and pending_key = p_key
  returning * into g;
  if not found then return to_jsonb(false); end if;

  if p_phrase is not null then
    insert into public.phrase_days as d (user_id, lang, phrase_id, day, helped)
      values (g.user_id, g.learn_lang, p_phrase, public.india_today(), p_helped)
      on conflict (user_id, lang, phrase_id, day) do update set helped = d.helped and excluded.helped;
  end if;
  return to_jsonb(true);
end $$;

-- Gives up a claimed turn, so the player can try again at once.
create function public.cancel_turn(p_game uuid, p_key uuid) returns jsonb
language sql set search_path = ''
as $$
  update public.games set pending_key = null, pending_since = null where id = p_game and pending_key = p_key
  returning to_jsonb(true)
$$;

-- Functions are open to everyone by default. Only the server may call these.
revoke execute on function public.india_today(), public.new_game(uuid, text, text, text, jsonb),
  public.read_game(uuid, uuid), public.paid_today(uuid, text),
  public.start_turn(uuid, uuid, uuid, boolean, int, int), public.finish_turn(uuid, uuid, jsonb, jsonb, text, boolean),
  public.cancel_turn(uuid, uuid) from public, anon, authenticated;
grant execute on function public.india_today(), public.new_game(uuid, text, text, text, jsonb),
  public.read_game(uuid, uuid), public.paid_today(uuid, text),
  public.start_turn(uuid, uuid, uuid, boolean, int, int), public.finish_turn(uuid, uuid, jsonb, jsonb, text, boolean),
  public.cancel_turn(uuid, uuid) to service_role;

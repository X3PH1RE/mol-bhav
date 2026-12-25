-- The afternoon, when the player sells. Selling for more than the 35 it cost earns a sticker.
create or replace function public.award_sticker() returns trigger
language plpgsql set search_path = ''
as $$
declare
  v_sticker text := case
    when new.stall = 'morning' and new.paid < new.asked then 'first_bargain'
    when new.stall = 'noon' and new.paid < new.asked and not new.helped then 'solo'
    when new.stall = 'afternoon' and new.paid > 35 then 'stall'
    when new.stall = 'evening' then 'rival'
  end;
begin
  if v_sticker is not null then
    insert into public.stickers (user_id, sticker, lang) values (new.user_id, v_sticker, new.learn_lang)
      on conflict do nothing;
  end if;
  return new;
end $$;

-- As before, with the afternoon added.
create or replace function public.read_day(p_user uuid, p_learn text) returns jsonb
language sql stable set search_path = ''
as $$
  with deals as (
    select distinct on (stall) stall, jsonb_build_object('asked', asked, 'paid', paid, 'helped', helped) as deal
    from public.games
    where user_id = p_user and learn_lang = p_learn and status = 'deal'
      and (created_at at time zone 'Asia/Kolkata')::date = public.india_today()
    order by stall, created_at desc
  )
  select jsonb_build_object(
    'morning', (select deal from deals where stall = 'morning'),
    'noon', (select deal from deals where stall = 'noon'),
    'afternoon', (select deal from deals where stall = 'afternoon'),
    'evening', (select deal from deals where stall = 'evening'),
    'stickers', (
      select coalesce(jsonb_agg(sticker order by earned_at, sticker), '[]')
      from public.stickers where user_id = p_user and lang = p_learn
    )
  )
$$;

-- As before, with the best sale added.
create or replace function public.read_khata(p_user uuid, p_learn text) returns jsonb
language sql stable set search_path = ''
as $$
  with bought as (
    select *, (created_at at time zone 'Asia/Kolkata')::date as day
    from public.games where user_id = p_user and learn_lang = p_learn and status = 'deal'
  ),
  deals as (select distinct on (day, stall) day, stall, paid from bought order by day, stall, created_at desc),
  phrases as (
    select phrase_id, jsonb_agg(jsonb_build_object('day', day, 'helped', helped) order by day) as days
    from public.phrase_days where user_id = p_user and lang = p_learn group by phrase_id
  )
  select jsonb_build_object(
    'today', public.india_today(),
    'days', (select coalesce(jsonb_agg(day order by day), '[]') from public.market_days where user_id = p_user),
    'deals', (
      select coalesce(jsonb_agg(jsonb_build_object('day', day, 'stall', stall, 'paid', paid) order by day, stall), '[]')
      from deals
    ),
    'best', jsonb_build_object(
      'morning', (select min(paid) from bought where stall = 'morning'),
      'solo', (select min(paid) from bought where stall = 'noon' and not helped),
      'afternoon', (select max(paid) from bought where stall = 'afternoon')
    ),
    'phrases', (
      select coalesce(jsonb_agg(jsonb_build_object('id', phrase_id, 'days', days) order by phrase_id), '[]') from phrases
    ),
    'stickers', (
      select coalesce(jsonb_agg(sticker order by earned_at, sticker), '[]')
      from public.stickers where user_id = p_user and lang = p_learn
    )
  )
$$;

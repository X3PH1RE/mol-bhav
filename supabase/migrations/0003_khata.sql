-- Moves everything a guest earned to the account they signed in to. Running it again finds nothing to move.
create function public.merge_guest(p_guest uuid, p_account uuid) returns jsonb
language plpgsql set search_path = ''
as $$
begin
  if p_guest = p_account then return to_jsonb(false); end if;

  update public.games set user_id = p_account where user_id = p_guest;

  with moved as (delete from public.phrase_days where user_id = p_guest returning *)
  insert into public.phrase_days as d (user_id, lang, phrase_id, day, helped)
    select p_account, lang, phrase_id, day, helped from moved
    on conflict (user_id, lang, phrase_id, day) do update set helped = d.helped and excluded.helped;

  with moved as (delete from public.stickers where user_id = p_guest returning *)
  insert into public.stickers as s (user_id, sticker, lang, earned_at)
    select p_account, sticker, lang, earned_at from moved
    on conflict (user_id, sticker, lang) do update set earned_at = least(s.earned_at, excluded.earned_at);

  with moved as (delete from public.market_days where user_id = p_guest returning *)
  insert into public.market_days (user_id, day) select p_account, day from moved on conflict do nothing;

  with moved as (delete from public.profiles where id = p_guest returning *)
  insert into public.profiles (id, name, home_lang, learn_lang)
    select p_account, name, home_lang, learn_lang from moved on conflict do nothing;

  return to_jsonb(true);
end $$;

-- Everything the khata shows for one language. Prices are compared with the usual price in the app.
create function public.read_khata(p_user uuid, p_learn text) returns jsonb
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
      'solo', (select min(paid) from bought where stall = 'noon' and not helped)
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

revoke execute on function public.merge_guest(uuid, uuid), public.read_khata(uuid, text)
  from public, anon, authenticated;
grant execute on function public.merge_guest(uuid, uuid), public.read_khata(uuid, text) to service_role;

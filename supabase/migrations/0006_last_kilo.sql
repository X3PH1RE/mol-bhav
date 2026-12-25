-- The last kilo of the day. Beating the rival earns a sticker whatever it cost.
create or replace function public.award_sticker() returns trigger
language plpgsql set search_path = ''
as $$
declare
  v_sticker text := case
    when new.stall = 'morning' and new.paid < new.asked then 'first_bargain'
    when new.stall = 'noon' and new.paid < new.asked and not new.helped then 'solo'
    when new.stall = 'evening' then 'rival'
  end;
begin
  if v_sticker is not null then
    insert into public.stickers (user_id, sticker, lang) values (new.user_id, v_sticker, new.learn_lang)
      on conflict do nothing;
  end if;
  return new;
end $$;

-- As before, with the evening added.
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
    'evening', (select deal from deals where stall = 'evening'),
    'stickers', (
      select coalesce(jsonb_agg(sticker order by earned_at, sticker), '[]')
      from public.stickers where user_id = p_user and lang = p_learn
    )
  )
$$;

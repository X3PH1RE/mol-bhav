-- A sticker is earned in the same step that saves the deal, so neither can exist without the other.
create function public.award_sticker() returns trigger
language plpgsql set search_path = ''
as $$
declare
  v_sticker text := case
    when new.stall = 'morning' then 'first_bargain'
    when new.stall = 'noon' and not new.helped then 'solo'
  end;
begin
  if v_sticker is not null and new.paid < new.asked then
    insert into public.stickers (user_id, sticker, lang) values (new.user_id, v_sticker, new.learn_lang)
      on conflict do nothing;
  end if;
  return new;
end $$;

create trigger award_sticker after update on public.games
  for each row when (new.status = 'deal' and old.status is distinct from 'deal')
  execute function public.award_sticker();

-- Today's latest deal at each stall, and every sticker earned in this language.
create function public.read_day(p_user uuid, p_learn text) returns jsonb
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
    'stickers', (
      select coalesce(jsonb_agg(sticker order by earned_at, sticker), '[]')
      from public.stickers where user_id = p_user and lang = p_learn
    )
  )
$$;

revoke execute on function public.award_sticker(), public.read_day(uuid, text) from public, anon, authenticated;
grant execute on function public.award_sticker(), public.read_day(uuid, text) to service_role;

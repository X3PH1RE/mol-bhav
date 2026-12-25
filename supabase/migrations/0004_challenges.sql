-- Shares today's latest deal at a stall. The same deal always gets the same code. Null if there is no such deal.
create function public.create_challenge(p_user uuid, p_learn text, p_stall text, p_code text) returns jsonb
language plpgsql set search_path = ''
as $$
declare
  g public.games;
  v_code text;
begin
  -- The row lock makes a second request wait, and then find the first one's code.
  select * into g from public.games
  where user_id = p_user and learn_lang = p_learn and stall = p_stall and status = 'deal'
    and (created_at at time zone 'Asia/Kolkata')::date = public.india_today()
  order by created_at desc limit 1 for update;
  if not found then return null; end if;

  select code into v_code from public.challenges where game_id = g.id;
  if not found then
    v_code := p_code;
    insert into public.challenges (code, game_id, stall, lang, ask, paid)
      values (v_code, g.id, g.stall, g.learn_lang, g.asked, g.paid);
  end if;
  return public.read_challenge(v_code);
end $$;

-- Anyone with the link sees this, so it must never include the secret or anything about the player.
create function public.read_challenge(p_code text) returns jsonb
language sql stable set search_path = ''
as $$
  select jsonb_build_object('code', code, 'stall', stall, 'lang', lang, 'ask', ask, 'paid', paid)
  from public.challenges where code = p_code
$$;

revoke execute on function public.create_challenge(uuid, text, text, text), public.read_challenge(text)
  from public, anon, authenticated;
grant execute on function public.create_challenge(uuid, text, text, text), public.read_challenge(text) to service_role;

-- As before, with the last thing that was said, so that a reload can repeat it.
create or replace function public.read_game(p_user uuid, p_game uuid) returns jsonb
language sql stable set search_path = ''
as $$
  select jsonb_build_object(
    'state', state, 'home', home_lang, 'learn', learn_lang, 'line', last_result ->> 'line'
  )
  from public.games where id = p_game and user_id = p_user
$$;

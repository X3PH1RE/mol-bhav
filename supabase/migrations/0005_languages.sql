-- The languages a player last used, so a new device can open in them. Null if they have never played.
create function public.read_pair(p_user uuid) returns jsonb
language sql stable set search_path = ''
as $$
  select jsonb_build_object('home', home_lang, 'learn', learn_lang) from public.profiles where id = p_user
$$;

revoke execute on function public.read_pair(uuid) from public, anon, authenticated;
grant execute on function public.read_pair(uuid) to service_role;

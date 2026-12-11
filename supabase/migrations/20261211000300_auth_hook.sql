-- Custom Access Token Hook：把 user_role / app_status 写进 JWT（12.2）。
-- 部署后在 Supabase Dashboard → Authentication → Hooks 指向该函数。
-- 禁止覆盖 JWT 保留的 role claim（PostgREST 用它切换 Postgres 角色）。

create or replace function public.custom_access_token_hook(event jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  claims jsonb := coalesce(event -> 'claims', '{}'::jsonb);
  v_role text;
  v_status text;
begin
  select p.role::text, p.status::text
  into v_role, v_status
  from public.profiles p
  where p.id = (event ->> 'user_id')::uuid;

  claims := jsonb_set(claims, '{user_role}', to_jsonb(coalesce(v_role, 'MEMBER')));
  claims := jsonb_set(claims, '{app_status}', to_jsonb(coalesce(v_status, 'PENDING')));

  return jsonb_set(event, '{claims}', claims);
end;
$$;

grant usage on schema public to supabase_auth_admin;
grant select on table public.profiles to supabase_auth_admin;
grant execute on function public.custom_access_token_hook to supabase_auth_admin;
revoke execute on function public.custom_access_token_hook from authenticated, anon, public;

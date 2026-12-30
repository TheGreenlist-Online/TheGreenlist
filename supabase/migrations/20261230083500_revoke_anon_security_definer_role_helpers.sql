-- Supabase advisor 0028: role-helper SECURITY DEFINER functions were callable by anon via /rest/v1/rpc.
-- No anon/public RLS policy references them and the app never calls them before sign-in.
-- Applied to staging (otmaxtjstvbfckpgbwdi) and production (idtnlninotxwqpznbwur) on 2026-12-30.
revoke execute on function public.can_manage_organization_members(uuid), public.current_role_category(), public.current_user_role(), public.has_permission(text), public.is_admin(), public.is_operator(), public.is_platform_owner(), public.is_reviewer(), public.role_category(public.app_role) from public, anon;
grant execute on function public.can_manage_organization_members(uuid), public.current_role_category(), public.current_user_role(), public.has_permission(text), public.is_admin(), public.is_operator(), public.is_platform_owner(), public.is_reviewer(), public.role_category(public.app_role) to authenticated, service_role;

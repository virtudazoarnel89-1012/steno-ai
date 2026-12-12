-- Trigger functions run automatically; nobody needs to call them through the API.
-- (is_admin() stays callable because row-level security policies use it; it only reveals whether the caller is an admin.)
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.protect_role() from public, anon, authenticated;

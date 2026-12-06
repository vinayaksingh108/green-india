-- Applied to Supabase project so the helper has a fixed search path.
ALTER FUNCTION public.app_user_id() SET search_path = public, extensions;


ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS avatar_url text DEFAULT '';

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, avatar_url, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', ''),
    COALESCE(NEW.email, ''),
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', NEW.raw_user_meta_data->>'picture', ''),
    'user'
  )
  ON CONFLICT (id) DO UPDATE SET
    full_name = CASE WHEN public.profiles.full_name = '' THEN EXCLUDED.full_name ELSE public.profiles.full_name END,
    email = CASE WHEN public.profiles.email = '' THEN EXCLUDED.email ELSE public.profiles.email END,
    avatar_url = CASE WHEN COALESCE(public.profiles.avatar_url, '') = '' THEN EXCLUDED.avatar_url ELSE public.profiles.avatar_url END;
  RETURN NEW;
END;
$$;

INSERT INTO public.profiles (id, full_name, email, avatar_url, role)
SELECT
  id,
  COALESCE(raw_user_meta_data->>'full_name', raw_user_meta_data->>'name', ''),
  COALESCE(email, ''),
  COALESCE(raw_user_meta_data->>'avatar_url', raw_user_meta_data->>'picture', ''),
  'user'
FROM auth.users
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
CREATE POLICY "profiles_insert_own" ON public.profiles
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = id AND role = 'user');

GRANT USAGE ON SCHEMA public TO anon, authenticated;

REVOKE ALL ON public.profiles FROM anon;
REVOKE ALL ON public.saved_providers FROM anon;
REVOKE ALL ON public.appointment_requests FROM anon;
REVOKE ALL ON public.reported_concerns FROM anon;
REVOKE ALL ON public.admin_activity_logs FROM anon;
REVOKE TRUNCATE, TRIGGER, REFERENCES ON public.profiles, public.providers_enrichment, public.caresphere_reviews, public.saved_providers, public.appointment_requests, public.reported_concerns, public.admin_activity_logs FROM anon, authenticated;

GRANT SELECT ON public.providers_enrichment TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.providers_enrichment TO authenticated;

GRANT SELECT ON public.caresphere_reviews TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.caresphere_reviews TO authenticated;

GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT SELECT, INSERT, DELETE ON public.saved_providers TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.appointment_requests TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.reported_concerns TO authenticated;
GRANT SELECT, INSERT ON public.admin_activity_logs TO authenticated;

NOTIFY pgrst, 'reload schema';

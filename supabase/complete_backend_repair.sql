ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS avatar_url text DEFAULT '';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS city_state text DEFAULT '';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS city_code text DEFAULT '';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS city_lat double precision;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS city_lng double precision;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'active';

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'profiles_status_check') THEN
    ALTER TABLE public.profiles ADD CONSTRAINT profiles_status_check CHECK (status IN ('active', 'suspended'));
  END IF;
END $$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin' AND status = 'active'
  );
$$;

CREATE OR REPLACE FUNCTION public.is_active_user()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid() AND status = 'active'
  );
$$;

CREATE OR REPLACE FUNCTION public.prevent_role_escalation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_admin() THEN
    IF NEW.role IS DISTINCT FROM OLD.role THEN NEW.role := OLD.role; END IF;
    IF NEW.status IS DISTINCT FROM OLD.status THEN NEW.status := OLD.status; END IF;
  END IF;
  IF OLD.role = 'admin' AND (NEW.role <> 'admin' OR NEW.status <> 'active') THEN
    IF (SELECT COUNT(*) FROM public.profiles WHERE role = 'admin' AND status = 'active' AND id <> OLD.id) = 0 THEN
      RAISE EXCEPTION 'Cannot remove or suspend the last active administrator.';
    END IF;
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_role_escalation ON public.profiles;
CREATE TRIGGER trg_prevent_role_escalation
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_role_escalation();

CREATE OR REPLACE FUNCTION public.prevent_last_admin_delete()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF OLD.role = 'admin' AND OLD.status = 'active' THEN
    IF (SELECT COUNT(*) FROM public.profiles WHERE role = 'admin' AND status = 'active' AND id <> OLD.id) = 0 THEN
      RAISE EXCEPTION 'Cannot delete the last active administrator.';
    END IF;
  END IF;
  RETURN OLD;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_last_admin_delete ON public.profiles;
CREATE TRIGGER trg_prevent_last_admin_delete
  BEFORE DELETE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_last_admin_delete();

CREATE OR REPLACE FUNCTION public.prevent_review_self_approval()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_admin() THEN
    IF TG_OP = 'INSERT' THEN
      NEW.status := 'pending';
    ELSIF TG_OP = 'UPDATE' THEN
      IF NEW.review_text IS DISTINCT FROM OLD.review_text OR NEW.overall_rating IS DISTINCT FROM OLD.overall_rating THEN
        NEW.status := 'pending';
      ELSIF NEW.status IS DISTINCT FROM OLD.status THEN
        NEW.status := OLD.status;
      END IF;
    END IF;
  ELSE
    IF NEW.user_id = auth.uid() AND NEW.status = 'published' THEN
      RAISE EXCEPTION 'Administrators cannot approve their own reviews.';
    END IF;
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_review_self_approval ON public.caresphere_reviews;
CREATE TRIGGER trg_prevent_review_self_approval
  BEFORE INSERT OR UPDATE ON public.caresphere_reviews
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_review_self_approval();

CREATE UNIQUE INDEX IF NOT EXISTS idx_reviews_unique_user_place
  ON public.caresphere_reviews (user_id, place_id);

CREATE UNIQUE INDEX IF NOT EXISTS idx_appt_no_duplicate_active
  ON public.appointment_requests (user_id, place_id, preferred_date, preferred_slot)
  WHERE status <> 'Cancelled';

CREATE OR REPLACE FUNCTION public.enforce_appointment_rules()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.preferred_date < CURRENT_DATE THEN
      RAISE EXCEPTION 'Appointment date cannot be in the past.';
    END IF;
    IF NOT public.is_admin() THEN
      NEW.status := 'Requested';
    END IF;
  ELSIF TG_OP = 'UPDATE' THEN
    IF NOT public.is_admin() THEN
      IF NEW.status IS DISTINCT FROM OLD.status AND NEW.status <> 'Cancelled' THEN
        RAISE EXCEPTION 'Only administrators or providers can confirm or complete appointments.';
      END IF;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_enforce_appointment_rules ON public.appointment_requests;
CREATE TRIGGER trg_enforce_appointment_rules
  BEFORE INSERT OR UPDATE ON public.appointment_requests
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_appointment_rules();

CREATE OR REPLACE FUNCTION public.enforce_report_defaults()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_admin() THEN
    NEW.status := 'Open';
    NEW.admin_notes := '';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_enforce_report_defaults ON public.reported_concerns;
CREATE TRIGGER trg_enforce_report_defaults
  BEFORE INSERT ON public.reported_concerns
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_report_defaults();

DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
CREATE POLICY "profiles_insert_own" ON public.profiles
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = id AND role = 'user' AND status = 'active');

DROP POLICY IF EXISTS "reviews_auth_insert" ON public.caresphere_reviews;
CREATE POLICY "reviews_auth_insert" ON public.caresphere_reviews
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id AND public.is_active_user());

DROP POLICY IF EXISTS "saved_insert_own" ON public.saved_providers;
CREATE POLICY "saved_insert_own" ON public.saved_providers
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id AND public.is_active_user());

DROP POLICY IF EXISTS "appt_insert_own" ON public.appointment_requests;
CREATE POLICY "appt_insert_own" ON public.appointment_requests
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id AND public.is_active_user());

DROP POLICY IF EXISTS "reports_insert_own" ON public.reported_concerns;
CREATE POLICY "reports_insert_own" ON public.reported_concerns
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id AND public.is_active_user());

DROP POLICY IF EXISTS "admin_logs_insert" ON public.admin_activity_logs;
CREATE POLICY "admin_logs_insert" ON public.admin_activity_logs
  FOR INSERT TO authenticated
  WITH CHECK (public.is_admin() AND admin_id = auth.uid());

CREATE OR REPLACE FUNCTION public.admin_log_action(
  p_action text,
  p_target_table text DEFAULT '',
  p_target_id text DEFAULT '',
  p_details text DEFAULT ''
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_log_id uuid;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Administrator permission required.';
  END IF;
  INSERT INTO public.admin_activity_logs (admin_id, action, target_table, target_id, details)
  VALUES (auth.uid(), p_action, COALESCE(p_target_table, ''), COALESCE(p_target_id, ''), COALESCE(p_details, ''))
  RETURNING id INTO v_log_id;
  RETURN v_log_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_set_user_status(
  p_user_id uuid,
  p_status text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Administrator permission required.';
  END IF;
  IF p_status NOT IN ('active', 'suspended') THEN
    RAISE EXCEPTION 'Invalid account status.';
  END IF;
  IF p_user_id = auth.uid() AND p_status = 'suspended' THEN
    RAISE EXCEPTION 'Administrators cannot suspend their own account.';
  END IF;
  UPDATE public.profiles SET status = p_status WHERE id = p_user_id;
  INSERT INTO public.admin_activity_logs (admin_id, action, target_table, target_id, details)
  VALUES (auth.uid(), 'set_user_status', 'profiles', p_user_id::text, p_status);
END;
$$;

REVOKE ALL ON FUNCTION public.admin_log_action(text, text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_log_action(text, text, text, text) TO authenticated;
REVOKE ALL ON FUNCTION public.admin_set_user_status(uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_set_user_status(uuid, text) TO authenticated;

GRANT USAGE ON SCHEMA public TO anon, authenticated;
REVOKE ALL ON public.profiles, public.saved_providers, public.appointment_requests, public.reported_concerns, public.admin_activity_logs FROM anon;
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

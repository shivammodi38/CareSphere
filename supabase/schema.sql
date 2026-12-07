CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  phone text DEFAULT '',
  city text DEFAULT 'Pune',
  role text NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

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
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.email, ''),
    'user'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

CREATE OR REPLACE FUNCTION public.prevent_role_escalation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role AND NOT public.is_admin() THEN
    NEW.role := OLD.role;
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

CREATE TABLE IF NOT EXISTS public.providers_enrichment (
  place_id text PRIMARY KEY,
  category text NOT NULL CHECK (category IN ('doctors', 'hospitals', 'stores', 'diagnostics')),
  city text NOT NULL DEFAULT '',
  verified boolean NOT NULL DEFAULT false,
  verification_label text NOT NULL DEFAULT 'CareSphere Verified',
  qualification text DEFAULT '',
  reg_number text DEFAULT '',
  reg_source text DEFAULT '',
  consultation_fee numeric(10, 2),
  facilities text[] NOT NULL DEFAULT '{}',
  treatment_prices jsonb NOT NULL DEFAULT '[]'::jsonb,
  updated_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.pharmacy_medicine_prices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  place_id text NOT NULL,
  medicine_name text NOT NULL,
  generic_name text DEFAULT '',
  pack_size text DEFAULT '',
  price numeric(10, 2),
  stock_status text NOT NULL DEFAULT 'Information unavailable' CHECK (stock_status IN ('In Stock', 'Limited Stock', 'Out of Stock', 'Information unavailable')),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_pharmacy_med_place ON public.pharmacy_medicine_prices (place_id);
CREATE INDEX IF NOT EXISTS idx_pharmacy_med_name ON public.pharmacy_medicine_prices (lower(medicine_name));

CREATE TABLE IF NOT EXISTS public.diagnostic_test_prices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  place_id text NOT NULL,
  test_name text NOT NULL,
  category text DEFAULT '',
  price numeric(10, 2),
  turnaround_time text DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_diag_test_place ON public.diagnostic_test_prices (place_id);

CREATE TABLE IF NOT EXISTS public.caresphere_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  place_id text NOT NULL,
  provider_name text NOT NULL,
  provider_category text DEFAULT '',
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  author_name text NOT NULL,
  overall_rating integer NOT NULL CHECK (overall_rating BETWEEN 1 AND 5),
  cleanliness_rating integer CHECK (cleanliness_rating BETWEEN 1 AND 5),
  staff_rating integer CHECK (staff_rating BETWEEN 1 AND 5),
  wait_time_rating integer CHECK (wait_time_rating BETWEEN 1 AND 5),
  pricing_rating integer CHECK (pricing_rating BETWEEN 1 AND 5),
  review_text text NOT NULL,
  status text NOT NULL DEFAULT 'published' CHECK (status IN ('published', 'hidden')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_reviews_place ON public.caresphere_reviews (place_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.saved_providers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  place_id text NOT NULL,
  provider_name text NOT NULL,
  provider_category text NOT NULL,
  city text DEFAULT '',
  locality text DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, place_id)
);

CREATE INDEX IF NOT EXISTS idx_saved_user ON public.saved_providers (user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.appointment_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  place_id text NOT NULL,
  provider_name text NOT NULL,
  provider_category text DEFAULT '',
  patient_name text NOT NULL,
  patient_phone text NOT NULL,
  preferred_date date NOT NULL,
  preferred_slot text NOT NULL,
  notes text DEFAULT '',
  status text NOT NULL DEFAULT 'Requested' CHECK (status IN ('Requested', 'Confirmed', 'Cancelled', 'Completed')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_appt_user ON public.appointment_requests (user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.reported_concerns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  place_id text NOT NULL,
  provider_name text NOT NULL,
  issue_type text NOT NULL,
  details text NOT NULL,
  status text NOT NULL DEFAULT 'Open' CHECK (status IN ('Open', 'Under Review', 'Resolved', 'Dismissed')),
  admin_notes text DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_reports_status ON public.reported_concerns (status, created_at DESC);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.providers_enrichment ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pharmacy_medicine_prices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.diagnostic_test_prices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.caresphere_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_providers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointment_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reported_concerns ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "profiles_select_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_select_own_or_admin" ON public.profiles
  FOR SELECT TO authenticated
  USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "profiles_update_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_update_own_or_admin" ON public.profiles
  FOR UPDATE TO authenticated
  USING (auth.uid() = id OR public.is_admin())
  WITH CHECK (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "enrichment_public_read" ON public.providers_enrichment;
CREATE POLICY "enrichment_public_read" ON public.providers_enrichment
  FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "enrichment_admin_write" ON public.providers_enrichment;
CREATE POLICY "enrichment_admin_write" ON public.providers_enrichment
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "pharmacy_prices_public_read" ON public.pharmacy_medicine_prices;
CREATE POLICY "pharmacy_prices_public_read" ON public.pharmacy_medicine_prices
  FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "pharmacy_prices_admin_write" ON public.pharmacy_medicine_prices;
CREATE POLICY "pharmacy_prices_admin_write" ON public.pharmacy_medicine_prices
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "diag_prices_public_read" ON public.diagnostic_test_prices;
CREATE POLICY "diag_prices_public_read" ON public.diagnostic_test_prices
  FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "diag_prices_admin_write" ON public.diagnostic_test_prices;
CREATE POLICY "diag_prices_admin_write" ON public.diagnostic_test_prices
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "reviews_public_read" ON public.caresphere_reviews;
CREATE POLICY "reviews_public_read" ON public.caresphere_reviews
  FOR SELECT TO anon, authenticated
  USING (status = 'published' OR auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "reviews_auth_insert" ON public.caresphere_reviews;
CREATE POLICY "reviews_auth_insert" ON public.caresphere_reviews
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "reviews_owner_or_admin_update" ON public.caresphere_reviews;
CREATE POLICY "reviews_owner_or_admin_update" ON public.caresphere_reviews
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "reviews_owner_or_admin_delete" ON public.caresphere_reviews;
CREATE POLICY "reviews_owner_or_admin_delete" ON public.caresphere_reviews
  FOR DELETE TO authenticated
  USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "saved_select_own" ON public.saved_providers;
CREATE POLICY "saved_select_own" ON public.saved_providers
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "saved_insert_own" ON public.saved_providers;
CREATE POLICY "saved_insert_own" ON public.saved_providers
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "saved_delete_own" ON public.saved_providers;
CREATE POLICY "saved_delete_own" ON public.saved_providers
  FOR DELETE TO authenticated
  USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "appt_select_own_or_admin" ON public.appointment_requests;
CREATE POLICY "appt_select_own_or_admin" ON public.appointment_requests
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "appt_insert_own" ON public.appointment_requests;
CREATE POLICY "appt_insert_own" ON public.appointment_requests
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "appt_update_own_or_admin" ON public.appointment_requests;
CREATE POLICY "appt_update_own_or_admin" ON public.appointment_requests
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "reports_select_own_or_admin" ON public.reported_concerns;
CREATE POLICY "reports_select_own_or_admin" ON public.reported_concerns
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "reports_insert_own" ON public.reported_concerns;
CREATE POLICY "reports_insert_own" ON public.reported_concerns
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "reports_admin_update" ON public.reported_concerns;
CREATE POLICY "reports_admin_update" ON public.reported_concerns
  FOR UPDATE TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "reports_admin_delete" ON public.reported_concerns;
CREATE POLICY "reports_admin_delete" ON public.reported_concerns
  FOR DELETE TO authenticated
  USING (public.is_admin());

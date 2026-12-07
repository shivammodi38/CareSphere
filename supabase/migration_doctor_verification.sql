ALTER TABLE public.providers_enrichment
  ADD COLUMN IF NOT EXISTS emergency_services boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS facility_type text NOT NULL DEFAULT 'private' CHECK (facility_type IN ('government', 'private', 'trust'));

CREATE TABLE IF NOT EXISTS public.practitioners (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  place_id text NOT NULL,
  full_name text NOT NULL,
  qualifications text DEFAULT '',
  degrees text DEFAULT '',
  specialization text DEFAULT '',
  years_experience integer,
  registration_number text DEFAULT '',
  registering_authority text DEFAULT '',
  hospital_affiliation text DEFAULT '',
  consultation_fee numeric(10, 2),
  languages_spoken text[] NOT NULL DEFAULT '{}',
  verification_status text NOT NULL DEFAULT 'not_verified' CHECK (verification_status IN ('verified', 'pending', 'not_verified')),
  verification_source text DEFAULT '',
  verified_at timestamptz,
  verified_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  submitted_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_practitioners_place ON public.practitioners (place_id);
CREATE INDEX IF NOT EXISTS idx_practitioners_status ON public.practitioners (verification_status);

CREATE TABLE IF NOT EXISTS public.verification_evidence (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  practitioner_id uuid NOT NULL REFERENCES public.practitioners(id) ON DELETE CASCADE,
  submitted_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  document_reference text NOT NULL,
  authority_url text DEFAULT '',
  notes text DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.verification_audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  practitioner_id uuid NOT NULL REFERENCES public.practitioners(id) ON DELETE CASCADE,
  previous_status text NOT NULL,
  new_status text NOT NULL,
  verification_source text DEFAULT '',
  notes text DEFAULT '',
  acted_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION public.prevent_self_verification()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_admin() THEN
    IF TG_OP = 'INSERT' THEN
      NEW.verification_status := 'pending';
      NEW.verified_at := NULL;
      NEW.verified_by := NULL;
    ELSIF TG_OP = 'UPDATE' THEN
      NEW.verification_status := OLD.verification_status;
      NEW.verified_at := OLD.verified_at;
      NEW.verified_by := OLD.verified_by;
    END IF;
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_self_verification ON public.practitioners;
CREATE TRIGGER trg_prevent_self_verification
  BEFORE INSERT OR UPDATE ON public.practitioners
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_self_verification();

ALTER TABLE public.practitioners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.verification_evidence ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.verification_audit_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "practitioners_public_read" ON public.practitioners;
CREATE POLICY "practitioners_public_read" ON public.practitioners
  FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "practitioners_auth_submit_pending" ON public.practitioners;
CREATE POLICY "practitioners_auth_submit_pending" ON public.practitioners
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = submitted_by AND verification_status = 'pending');

DROP POLICY IF EXISTS "practitioners_admin_update" ON public.practitioners;
CREATE POLICY "practitioners_admin_update" ON public.practitioners
  FOR UPDATE TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "practitioners_admin_delete" ON public.practitioners;
CREATE POLICY "practitioners_admin_delete" ON public.practitioners
  FOR DELETE TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "evidence_owner_or_admin_select" ON public.verification_evidence;
CREATE POLICY "evidence_owner_or_admin_select" ON public.verification_evidence
  FOR SELECT TO authenticated
  USING (auth.uid() = submitted_by OR public.is_admin());

DROP POLICY IF EXISTS "evidence_auth_insert" ON public.verification_evidence;
CREATE POLICY "evidence_auth_insert" ON public.verification_evidence
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = submitted_by);

DROP POLICY IF EXISTS "audit_admin_only_select" ON public.verification_audit_logs;
CREATE POLICY "audit_admin_only_select" ON public.verification_audit_logs
  FOR SELECT TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "audit_admin_only_insert" ON public.verification_audit_logs;
CREATE POLICY "audit_admin_only_insert" ON public.verification_audit_logs
  FOR INSERT TO authenticated
  WITH CHECK (public.is_admin());

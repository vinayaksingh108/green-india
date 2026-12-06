-- Supabase authorization hardening.
-- Apply only after reviewing the public-read and reviewer-write policy model.

ALTER TABLE app_users ADD COLUMN IF NOT EXISTS auth_user_id uuid UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS app_users_auth_user_idx ON app_users(auth_user_id);

CREATE SCHEMA IF NOT EXISTS private;

CREATE OR REPLACE FUNCTION private.has_role(required_role user_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, private
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM user_roles ur
    JOIN app_users au ON au.id = ur.user_id
    WHERE au.auth_user_id = (SELECT auth.uid())
      AND ur.role IN ('super_admin', required_role)
  );
$$;

REVOKE ALL ON FUNCTION private.has_role(user_role) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.has_role(user_role) TO authenticated;

ALTER TABLE app_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE states ENABLE ROW LEVEL SECURITY;
ALTER TABLE districts ENABLE ROW LEVEL SECURITY;
ALTER TABLE administrative_regions ENABLE ROW LEVEL SECURITY;
ALTER TABLE authorities ENABLE ROW LEVEL SECURITY;
ALTER TABLE outreach_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE source_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE plantation_sites ENABLE ROW LEVEL SECURITY;
ALTER TABLE tree_species ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_species_guidelines ENABLE ROW LEVEL SECURITY;
ALTER TABLE nurseries ENABLE ROW LEVEL SECURITY;
ALTER TABLE ngos ENABLE ROW LEVEL SECURITY;
ALTER TABLE plantation_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE verification_events ENABLE ROW LEVEL SECURITY;

-- Public map/library data is visible only after explicit publication.
CREATE POLICY public_states_read ON states FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY public_districts_read ON districts FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY public_regions_read ON administrative_regions FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY public_sites_read ON plantation_sites FOR SELECT TO anon, authenticated
  USING (published_at IS NOT NULL AND withdrawn_at IS NULL AND verification_status = 'officially_verified');
CREATE POLICY public_species_read ON tree_species FOR SELECT TO anon, authenticated
  USING (verification_status = 'officially_verified');
CREATE POLICY public_guidelines_read ON site_species_guidelines FOR SELECT TO anon, authenticated
  USING (EXISTS (
    SELECT 1 FROM plantation_sites ps
    WHERE ps.id = site_id AND ps.published_at IS NOT NULL AND ps.withdrawn_at IS NULL
      AND ps.verification_status = 'officially_verified'
  ));
CREATE POLICY public_nurseries_read ON nurseries FOR SELECT TO anon, authenticated
  USING (published_at IS NOT NULL AND verification_status = 'officially_verified');
CREATE POLICY public_ngos_read ON ngos FOR SELECT TO anon, authenticated
  USING (published_at IS NOT NULL AND verification_status = 'officially_verified');
CREATE POLICY public_events_read ON plantation_events FOR SELECT TO anon, authenticated
  USING (published_at IS NOT NULL AND review_status = 'approved' AND verification_status = 'officially_verified');
CREATE POLICY public_authorities_read ON authorities FOR SELECT TO anon, authenticated
  USING (verification_status = 'officially_verified');

-- Signed-in users may submit suggestions. Contact data remains hidden from public reads.
CREATE POLICY submissions_owner_read ON submissions FOR SELECT TO authenticated
  USING (submitter_user_id = (SELECT au.id FROM app_users au WHERE au.auth_user_id = (SELECT auth.uid()))
    OR (SELECT private.has_role('reviewer'::user_role)));
CREATE POLICY submissions_owner_insert ON submissions FOR INSERT TO authenticated
  WITH CHECK (submitter_user_id = (SELECT au.id FROM app_users au WHERE au.auth_user_id = (SELECT auth.uid())));
CREATE POLICY submissions_reviewer_update ON submissions FOR UPDATE TO authenticated
  USING ((SELECT private.has_role('reviewer'::user_role)))
  WITH CHECK ((SELECT private.has_role('reviewer'::user_role)));

-- Only reviewers/admins can inspect or change source documents, contacts, inbox data and audit history.
CREATE POLICY reviewer_app_users ON app_users FOR ALL TO authenticated
  USING ((SELECT private.has_role('reviewer'::user_role)))
  WITH CHECK ((SELECT private.has_role('reviewer'::user_role)));
CREATE POLICY reviewer_roles ON user_roles FOR ALL TO authenticated
  USING ((SELECT private.has_role('super_admin'::user_role)))
  WITH CHECK ((SELECT private.has_role('super_admin'::user_role)));
CREATE POLICY reviewer_contacts ON outreach_contacts FOR ALL TO authenticated
  USING ((SELECT private.has_role('reviewer'::user_role)))
  WITH CHECK ((SELECT private.has_role('reviewer'::user_role)));
CREATE POLICY reviewer_documents ON source_documents FOR ALL TO authenticated
  USING ((SELECT private.has_role('reviewer'::user_role)))
  WITH CHECK ((SELECT private.has_role('reviewer'::user_role)));
CREATE POLICY reviewer_emails ON email_messages FOR ALL TO authenticated
  USING ((SELECT private.has_role('reviewer'::user_role)))
  WITH CHECK ((SELECT private.has_role('reviewer'::user_role)));
CREATE POLICY reviewer_verification_events ON verification_events FOR ALL TO authenticated
  USING ((SELECT private.has_role('reviewer'::user_role)))
  WITH CHECK ((SELECT private.has_role('reviewer'::user_role)));

-- Prevent anonymous mutation of all published-record tables. Reviewers own mutations.
CREATE POLICY reviewer_sites ON plantation_sites FOR ALL TO authenticated
  USING ((SELECT private.has_role('reviewer'::user_role)))
  WITH CHECK ((SELECT private.has_role('reviewer'::user_role)));
CREATE POLICY reviewer_species ON tree_species FOR ALL TO authenticated
  USING ((SELECT private.has_role('reviewer'::user_role)))
  WITH CHECK ((SELECT private.has_role('reviewer'::user_role)));
CREATE POLICY reviewer_guidelines ON site_species_guidelines FOR ALL TO authenticated
  USING ((SELECT private.has_role('reviewer'::user_role)))
  WITH CHECK ((SELECT private.has_role('reviewer'::user_role)));
CREATE POLICY reviewer_nurseries ON nurseries FOR ALL TO authenticated
  USING ((SELECT private.has_role('reviewer'::user_role)))
  WITH CHECK ((SELECT private.has_role('reviewer'::user_role)));
CREATE POLICY reviewer_ngos ON ngos FOR ALL TO authenticated
  USING ((SELECT private.has_role('reviewer'::user_role)))
  WITH CHECK ((SELECT private.has_role('reviewer'::user_role)));
CREATE POLICY reviewer_events ON plantation_events FOR ALL TO authenticated
  USING ((SELECT private.has_role('reviewer'::user_role)))
  WITH CHECK ((SELECT private.has_role('reviewer'::user_role)));


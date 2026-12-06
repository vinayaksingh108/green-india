CREATE TABLE IF NOT EXISTS document_extractions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id uuid NOT NULL REFERENCES source_documents(id) ON DELETE CASCADE,
  extracted_payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  confidence numeric CHECK (confidence IS NULL OR (confidence >= 0 AND confidence <= 1)),
  extraction_status text NOT NULL DEFAULT 'needs_review' CHECK (extraction_status IN ('queued', 'processing', 'needs_review', 'accepted', 'rejected', 'failed')),
  reviewed_by uuid REFERENCES app_users(id),
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS gis_layers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  layer_key text NOT NULL UNIQUE,
  layer_name text NOT NULL,
  layer_type text NOT NULL,
  source_name text,
  source_url text,
  license_note text,
  coverage_note text,
  update_date date,
  storage_object_key text,
  is_enabled boolean NOT NULL DEFAULT false,
  verification_status verification_status NOT NULL DEFAULT 'unverified',
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS tree_monitoring (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id uuid REFERENCES plantation_sites(id),
  reporter_user_id uuid REFERENCES app_users(id),
  species_id uuid REFERENCES tree_species(id),
  planted_on date,
  location geography(Point, 4326),
  initial_photo_object_key text,
  progress_photo_object_keys jsonb NOT NULL DEFAULT '[]'::jsonb,
  watering_reminder_days integer CHECK (watering_reminder_days IS NULL OR watering_reminder_days > 0),
  maintenance_log jsonb NOT NULL DEFAULT '[]'::jsonb,
  survival_status text NOT NULL DEFAULT 'reported' CHECK (survival_status IN ('reported', 'verified_alive', 'dead', 'unknown')),
  condition_note text,
  verification_status verification_status NOT NULL DEFAULT 'community_submitted',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS email_outbox (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient citext NOT NULL,
  subject text NOT NULL,
  body_text text NOT NULL,
  related_submission_id uuid REFERENCES submissions(id),
  provider text NOT NULL DEFAULT 'gmail',
  delivery_status text NOT NULL DEFAULT 'queued' CHECK (delivery_status IN ('queued', 'sending', 'sent', 'failed', 'cancelled')),
  provider_message_id text,
  failure_reason text,
  created_by uuid REFERENCES app_users(id),
  sent_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS document_extractions_document_idx ON document_extractions(document_id, extraction_status);
CREATE INDEX IF NOT EXISTS monitoring_site_idx ON tree_monitoring(site_id, survival_status, verification_status);
CREATE INDEX IF NOT EXISTS gis_layers_public_idx ON gis_layers(published_at, verification_status);
CREATE INDEX IF NOT EXISTS email_outbox_status_idx ON email_outbox(delivery_status, created_at);

ALTER TABLE document_extractions ENABLE ROW LEVEL SECURITY;
ALTER TABLE gis_layers ENABLE ROW LEVEL SECURITY;
ALTER TABLE tree_monitoring ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_outbox ENABLE ROW LEVEL SECURITY;

CREATE POLICY public_gis_layers_read ON gis_layers FOR SELECT TO anon, authenticated
  USING (published_at IS NOT NULL AND is_enabled = true AND verification_status = 'officially_verified');
CREATE POLICY monitoring_owner_read ON tree_monitoring FOR SELECT TO authenticated
  USING (reporter_user_id = (SELECT au.id FROM app_users au WHERE au.auth_user_id = (SELECT auth.uid())) OR (SELECT private.has_role('reviewer'::user_role)));
CREATE POLICY monitoring_owner_insert ON tree_monitoring FOR INSERT TO authenticated
  WITH CHECK (reporter_user_id = (SELECT au.id FROM app_users au WHERE au.auth_user_id = (SELECT auth.uid())));
CREATE POLICY monitoring_reviewer_update ON tree_monitoring FOR UPDATE TO authenticated
  USING ((SELECT private.has_role('reviewer'::user_role)))
  WITH CHECK ((SELECT private.has_role('reviewer'::user_role)));
CREATE POLICY reviewer_extractions ON document_extractions FOR ALL TO authenticated
  USING ((SELECT private.has_role('reviewer'::user_role)))
  WITH CHECK ((SELECT private.has_role('reviewer'::user_role)));
CREATE POLICY reviewer_gis_layers ON gis_layers FOR ALL TO authenticated
  USING ((SELECT private.has_role('reviewer'::user_role)))
  WITH CHECK ((SELECT private.has_role('reviewer'::user_role)));
CREATE POLICY reviewer_email_outbox ON email_outbox FOR ALL TO authenticated
  USING ((SELECT private.has_role('reviewer'::user_role)))
  WITH CHECK ((SELECT private.has_role('reviewer'::user_role)));

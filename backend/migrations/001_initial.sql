-- Green India production schema
-- Target: PostgreSQL 15+ with PostGIS 3+
-- This migration intentionally contains no seed locations or fabricated authority records.

CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS citext;

CREATE TYPE user_role AS ENUM ('super_admin', 'reviewer', 'government_official', 'ngo_editor', 'read_only');
CREATE TYPE verification_status AS ENUM ('officially_verified', 'under_verification', 'community_submitted', 'unverified', 'withdrawn');
CREATE TYPE permission_status AS ENUM ('permitted', 'prior_permission_required', 'restricted', 'not_verified');
CREATE TYPE activity_status AS ENUM ('proposed', 'upcoming', 'in_progress', 'completed');
CREATE TYPE review_status AS ENUM ('submitted', 'under_review', 'authority_verification', 'approved', 'rejected');
CREATE TYPE outreach_status AS ENUM ('not_contacted', 'email_sent', 'delivery_failed', 'awaiting_response', 'response_received', 'information_under_review', 'information_verified', 'published');
CREATE TYPE document_kind AS ENUM ('pdf', 'image', 'spreadsheet', 'csv', 'official_letter', 'scanned_document', 'kml', 'geojson', 'other');
CREATE TYPE record_kind AS ENUM ('government', 'ngo', 'nursery', 'event', 'plantation_site', 'species_guideline');

CREATE TABLE app_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  external_subject text UNIQUE,
  email citext NOT NULL UNIQUE,
  display_name text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE user_roles (
  user_id uuid NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  role user_role NOT NULL,
  granted_by uuid REFERENCES app_users(id),
  granted_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, role)
);

CREATE TABLE states (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  code text NOT NULL UNIQUE,
  boundary geometry(MultiPolygon, 4326),
  source_document_id uuid,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE districts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  state_id uuid NOT NULL REFERENCES states(id),
  name text NOT NULL,
  code text,
  boundary geometry(MultiPolygon, 4326),
  coverage_status text NOT NULL DEFAULT 'no_information',
  coverage_note text,
  source_document_id uuid,
  last_verified_at timestamptz,
  UNIQUE (state_id, name)
);

CREATE TABLE administrative_regions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  district_id uuid NOT NULL REFERENCES districts(id),
  region_type text NOT NULL CHECK (region_type IN ('tehsil', 'block', 'village', 'ward', 'gram_panchayat')),
  name text NOT NULL,
  code text,
  boundary geometry(MultiPolygon, 4326),
  source_document_id uuid,
  UNIQUE (district_id, region_type, name)
);

CREATE TABLE authorities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  authority_type text NOT NULL,
  district_id uuid REFERENCES districts(id),
  official_email citext,
  phone text,
  website text,
  source_document_id uuid,
  verification_status verification_status NOT NULL DEFAULT 'unverified',
  last_verified_at timestamptz,
  UNIQUE (name, district_id)
);

CREATE TABLE outreach_contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  authority_id uuid NOT NULL REFERENCES authorities(id),
  email citext NOT NULL,
  contact_name text,
  source_document_id uuid,
  status outreach_status NOT NULL DEFAULT 'not_contacted',
  last_contacted_at timestamptz,
  UNIQUE (authority_id, email)
);

CREATE TABLE source_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  object_key text NOT NULL UNIQUE,
  original_filename text NOT NULL,
  media_type text NOT NULL,
  document_kind document_kind NOT NULL,
  byte_size bigint NOT NULL CHECK (byte_size >= 0),
  sha256 text NOT NULL,
  source_label text,
  source_url text,
  source_date date,
  uploaded_by uuid REFERENCES app_users(id),
  extracted_text text,
  extraction_status text NOT NULL DEFAULT 'not_started' CHECK (extraction_status IN ('not_started', 'queued', 'processing', 'needs_review', 'completed', 'failed')),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE states ADD CONSTRAINT states_source_fk FOREIGN KEY (source_document_id) REFERENCES source_documents(id);
ALTER TABLE districts ADD CONSTRAINT districts_source_fk FOREIGN KEY (source_document_id) REFERENCES source_documents(id);
ALTER TABLE administrative_regions ADD CONSTRAINT regions_source_fk FOREIGN KEY (source_document_id) REFERENCES source_documents(id);
ALTER TABLE authorities ADD CONSTRAINT authorities_source_fk FOREIGN KEY (source_document_id) REFERENCES source_documents(id);

CREATE TABLE plantation_sites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  site_name text NOT NULL,
  district_id uuid REFERENCES districts(id),
  region_id uuid REFERENCES administrative_regions(id),
  address text,
  land_ownership text,
  land_classification text,
  responsible_authority_id uuid REFERENCES authorities(id),
  location geography(Point, 4326),
  location_accuracy_m numeric CHECK (location_accuracy_m IS NULL OR location_accuracy_m >= 0),
  is_approximate boolean NOT NULL DEFAULT true,
  permission_status permission_status NOT NULL DEFAULT 'not_verified',
  verification_status verification_status NOT NULL DEFAULT 'unverified',
  activity_status activity_status NOT NULL DEFAULT 'proposed',
  required_approvals text,
  season text,
  soil_conditions text,
  water_conditions text,
  spacing_m numeric,
  maintenance_responsibility text,
  access_restrictions text,
  public_contact text,
  source_document_id uuid REFERENCES source_documents(id),
  last_verified_at timestamptz,
  published_at timestamptz,
  withdrawn_at timestamptz,
  created_by uuid REFERENCES app_users(id),
  updated_by uuid REFERENCES app_users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((location IS NULL) OR (ST_SRID(location::geometry) = 4326)),
  CHECK (permission_status <> 'permitted' OR verification_status = 'officially_verified')
);

CREATE TABLE tree_species (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  common_name text NOT NULL,
  hindi_name text,
  scientific_name text NOT NULL,
  native_status text,
  climate text,
  soil_requirements text,
  water_requirements text,
  growth_characteristics text,
  mature_height_m numeric,
  root_characteristics text,
  plantation_season text,
  spacing_m numeric,
  maintenance_requirements text,
  ecological_benefits text,
  restrictions text,
  source_document_id uuid REFERENCES source_documents(id),
  verification_status verification_status NOT NULL DEFAULT 'unverified',
  UNIQUE (scientific_name)
);

CREATE TABLE site_species_guidelines (
  site_id uuid NOT NULL REFERENCES plantation_sites(id) ON DELETE CASCADE,
  species_id uuid NOT NULL REFERENCES tree_species(id),
  recommendation_type text NOT NULL CHECK (recommendation_type IN ('recommended', 'permitted', 'restricted', 'prohibited')),
  rationale text,
  source_document_id uuid REFERENCES source_documents(id),
  PRIMARY KEY (site_id, species_id)
);

CREATE TABLE nurseries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  nursery_type text NOT NULL,
  district_id uuid REFERENCES districts(id),
  address text,
  location geography(Point, 4326),
  contact text,
  opening_hours text,
  availability_note text,
  responsible_authority_id uuid REFERENCES authorities(id),
  verification_status verification_status NOT NULL DEFAULT 'unverified',
  source_document_id uuid REFERENCES source_documents(id),
  last_verified_at timestamptz,
  published_at timestamptz
);

CREATE TABLE ngos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  description text,
  email citext,
  website text,
  operating_regions text,
  verification_status verification_status NOT NULL DEFAULT 'unverified',
  source_document_id uuid REFERENCES source_documents(id),
  submitted_by uuid REFERENCES app_users(id),
  published_at timestamptz
);

CREATE TABLE plantation_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  organizer_authority_id uuid REFERENCES authorities(id),
  organizer_ngo_id uuid REFERENCES ngos(id),
  site_id uuid REFERENCES plantation_sites(id),
  starts_at timestamptz,
  ends_at timestamptz,
  registration_url text,
  participation_requirements text,
  contact text,
  review_status review_status NOT NULL DEFAULT 'submitted',
  verification_status verification_status NOT NULL DEFAULT 'unverified',
  source_document_id uuid REFERENCES source_documents(id),
  published_at timestamptz
);

CREATE TABLE submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_type record_kind NOT NULL,
  submitter_user_id uuid REFERENCES app_users(id),
  submitter_name text,
  submitter_email citext,
  payload jsonb NOT NULL,
  review_status review_status NOT NULL DEFAULT 'submitted',
  assigned_to uuid REFERENCES app_users(id),
  reviewed_by uuid REFERENCES app_users(id),
  reviewed_at timestamptz,
  decision_note text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE email_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider text NOT NULL DEFAULT 'gmail',
  provider_message_id text NOT NULL UNIQUE,
  thread_id text,
  from_address citext,
  to_addresses jsonb,
  subject text,
  received_at timestamptz,
  body_text text,
  attachment_count integer NOT NULL DEFAULT 0,
  source_document_id uuid REFERENCES source_documents(id),
  processing_status text NOT NULL DEFAULT 'received' CHECK (processing_status IN ('received', 'queued', 'extracted', 'needs_review', 'linked', 'ignored')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE verification_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  record_type record_kind NOT NULL,
  record_id uuid NOT NULL,
  event_type text NOT NULL,
  previous_value jsonb,
  new_value jsonb,
  source_document_id uuid REFERENCES source_documents(id),
  reviewer_id uuid REFERENCES app_users(id),
  note text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE audit_log (
  id bigserial PRIMARY KEY,
  actor_user_id uuid REFERENCES app_users(id),
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id uuid,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX plantation_sites_location_gix ON plantation_sites USING gist (location);
CREATE INDEX plantation_sites_district_idx ON plantation_sites (district_id);
CREATE INDEX plantation_sites_status_idx ON plantation_sites (permission_status, verification_status, activity_status);
CREATE INDEX nurseries_location_gix ON nurseries USING gist (location);
CREATE INDEX regions_boundary_gix ON administrative_regions USING gist (boundary);
CREATE INDEX districts_boundary_gix ON districts USING gist (boundary);
CREATE INDEX documents_sha_idx ON source_documents (sha256);
CREATE INDEX submissions_review_idx ON submissions (review_status, created_at);
CREATE INDEX emails_processing_idx ON email_messages (processing_status, received_at);
CREATE INDEX verification_record_idx ON verification_events (record_type, record_id, created_at);

-- Application code sets this per transaction after authenticating the request.
CREATE OR REPLACE FUNCTION app_user_id() RETURNS uuid LANGUAGE sql STABLE AS $$
  SELECT NULLIF(current_setting('app.user_id', true), '')::uuid
$$;

ALTER TABLE submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY submissions_owner_or_reviewer ON submissions
  USING (submitter_user_id = app_user_id() OR EXISTS (
    SELECT 1 FROM user_roles ur WHERE ur.user_id = app_user_id() AND ur.role IN ('super_admin', 'reviewer')
  ));

CREATE POLICY audit_reviewer_only ON audit_log
  USING (EXISTS (
    SELECT 1 FROM user_roles ur WHERE ur.user_id = app_user_id() AND ur.role IN ('super_admin', 'reviewer')
  ));


-- Public website intake uses the existing moderated submissions table.
-- The edge function writes with a server-only key; visitors never receive
-- database credentials and every record remains submitted until review.

ALTER TYPE record_kind ADD VALUE IF NOT EXISTS 'contact_message';

CREATE INDEX IF NOT EXISTS submissions_review_created_idx
  ON submissions (review_status, created_at DESC);

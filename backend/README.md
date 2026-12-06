# Green India backend boundary

This folder contains the production data model and deployment contract for the
server-side features requested for Green India. The migration targets
PostgreSQL with PostGIS and deliberately contains no invented locations,
partnerships, nursery records, events, or government responses.

## What is covered

- Normalized records for districts, authorities, sites, species, nurseries,
  NGOs, events, submissions, email messages, documents, verification history,
  and audit logs.
- Separate permission, verification, and activity statuses.
- Geographic columns and GiST indexes for map queries.
- Moderation states for citizen, NGO, and event submissions.
- Source-document hashes and immutable verification events.
- Role table and database row-level-security foundations.
- Server-only environment variable contract for PostGIS, object storage, and
  Gmail OAuth.

## Required provisioning before this can be hosted

1. Provision a managed PostgreSQL 15+ database with PostGIS 3+.
2. Provision a private object-storage bucket for PDFs, images, KML and GeoJSON.
3. Register a Gmail OAuth web client for `vrikshsetu9@gmail.com`, with a
   server-side callback URL and refresh-token storage.
4. Add a server runtime/API. The current public Site is a static Vite app and
   cannot safely hold database credentials or OAuth tokens.
5. Add an administrator identity and grant `super_admin` only after the
   identity has been verified.

## Processing rules

- Gmail ingestion stores message metadata and attachments for review; it never
  publishes an extracted record automatically.
- Uploads must be MIME-checked, size-limited, virus-scanned, hashed, and stored
  outside the public web root.
- KML/GeoJSON must be parsed server-side, coordinate-validated, and checked for
  duplicates before review.
- Only a reviewer or super admin may transition a record to
  `officially_verified` or publish it.
- Every correction or withdrawal is appended to `verification_events`; prior
  evidence is not overwritten.

## Current status

The Supabase project is provisioned in `ap-south-1` with project ref
`sojemhxlzpuydsvjsdac`. The PostGIS schema and RLS policies are applied. No fake
credentials, OAuth tokens, storage objects, or government records have been
added.

The private storage bucket and Gmail OAuth client still require server-side
configuration. The public Site must use only the publishable Supabase key; the
service-role key and Gmail refresh token must remain in an Edge Function or
other server environment.

## Website form intake

The public `green-india-public` Edge Function receives Suggest a Location and Contact Us reports without exposing database credentials. It stores each report in `submissions` with `review_status = submitted` and queues an `email_outbox` record addressed to `vrikshsetu9@gmail.com`.

The Admin dashboard's **Download Excel / CSV** button uses the authenticated `green-india-api/admin/submissions.csv` route. Excel opens the UTF-8 CSV directly, including the report payload and moderation status.

For immediate email delivery, configure these Edge Function secrets:

- `RESEND_API_KEY`
- `EMAIL_FROM` (a verified sender, for example `Green India <reports@example.org>`)
- `EMAIL_TO` (optional; defaults to `vrikshsetu9@gmail.com`)

Without those secrets, records remain safely queued for review and CSV export; the site does not claim that an email was sent.

-- 2026-11-26: client request — the contact form asks for first and last name separately.
-- "name" keeps the full name (emails, SAW search and CSV export); older rows only have "name".
ALTER TABLE contact_requests
  ADD COLUMN first_name VARCHAR(60) NULL AFTER name,
  ADD COLUMN last_name  VARCHAR(60) NULL AFTER first_name;

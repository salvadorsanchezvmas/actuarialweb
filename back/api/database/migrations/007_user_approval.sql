-- 2026-11-23: editors can register "client" and "uploader" users; they start as "pending"
-- and can't sign in until an administrator approves them (status -> active).
ALTER TABLE users MODIFY status ENUM('active','disabled','pending') NOT NULL DEFAULT 'active';
ALTER TABLE users ADD COLUMN created_by INT UNSIGNED NULL AFTER status;

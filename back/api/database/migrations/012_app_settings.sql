-- Admin settings editable from SAW (client request 2026-12-18).
-- First use: the OneDrive folder that holds the file repository (key 'onedrive.root_folder').
-- When the key is missing the API falls back to ONEDRIVE_ROOT_FOLDER in .env.
CREATE TABLE IF NOT EXISTS app_settings (
  setting_key    VARCHAR(80)  NOT NULL PRIMARY KEY,
  setting_value  TEXT         NULL,
  updated_by     INT UNSIGNED NULL,
  updated_at     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_setting_user FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

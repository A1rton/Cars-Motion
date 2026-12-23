-- A consumed slot keeps its revision, so retries cannot create a second unit.
CREATE TABLE IF NOT EXISTS editor_drafts (
  owner_id CHAR(36) NOT NULL,
  scope VARCHAR(16) NOT NULL,
  target VARCHAR(100) NOT NULL,
  vehicle_id VARCHAR(100),
  revision INT NOT NULL DEFAULT 0,
  base_revision INT NOT NULL DEFAULT 0,
  write_id CHAR(36),
  payload JSON,
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (owner_id,scope,target),
  FOREIGN KEY (owner_id) REFERENCES administrators(id) ON DELETE CASCADE,
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS editor_photos (
  id CHAR(36) PRIMARY KEY,
  owner_id CHAR(36) NOT NULL,
  target VARCHAR(100) NOT NULL,
  storage_key VARCHAR(100) NOT NULL UNIQUE,
  width INT NOT NULL,
  height INT NOT NULL,
  uploaded_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  INDEX draft_photos_owner (owner_id,target),
  FOREIGN KEY (owner_id) REFERENCES administrators(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Retrying an interrupted upload must not consume two places in the gallery.
CREATE TABLE IF NOT EXISTS editor_option_uploads (
  owner_id CHAR(36) NOT NULL,
  upload_id CHAR(36) NOT NULL,
  photo_id CHAR(36) NOT NULL,
  PRIMARY KEY (owner_id,upload_id),
  FOREIGN KEY (owner_id) REFERENCES administrators(id) ON DELETE CASCADE,
  FOREIGN KEY (photo_id) REFERENCES configurator_photos(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

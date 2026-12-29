-- The order and all advertisements are published as a single edition.
CREATE TABLE IF NOT EXISTS showcase_state (
  id TINYINT PRIMARY KEY,
  revision INT NOT NULL DEFAULT 0
) ENGINE=InnoDB;
INSERT IGNORE INTO showcase_state (id) VALUES (1);

CREATE TABLE IF NOT EXISTS showcase_entries (
  vehicle_id VARCHAR(100) PRIMARY KEY,
  position INT NOT NULL UNIQUE,
  photo_id CHAR(36) NOT NULL UNIQUE,
  storage_key CHAR(36) NOT NULL UNIQUE,
  description VARCHAR(180) NOT NULL,
  power VARCHAR(32) NOT NULL,
  drive VARCHAR(48) NOT NULL,
  transmission VARCHAR(64) NOT NULL,
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

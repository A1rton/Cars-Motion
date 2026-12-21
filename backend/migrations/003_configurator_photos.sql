CREATE TABLE IF NOT EXISTS configurator_photos (
  id CHAR(36) PRIMARY KEY,
  vehicle_id VARCHAR(100) NOT NULL,
  storage_key VARCHAR(100) NOT NULL UNIQUE,
  width INT NOT NULL,
  height INT NOT NULL,
  exposed BOOLEAN NOT NULL DEFAULT FALSE,
  unused_since DATETIME(3) DEFAULT CURRENT_TIMESTAMP(3),
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE,
  INDEX studio_photos_vehicle (vehicle_id),
  INDEX studio_photos_expiry (unused_since)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

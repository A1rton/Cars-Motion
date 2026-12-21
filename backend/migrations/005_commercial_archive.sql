-- Keep the pre-editor definition for rollback, without republishing it.
CREATE TABLE IF NOT EXISTS configurator_archive (
  vehicle_id VARCHAR(100) PRIMARY KEY,
  revision INT NOT NULL,
  enabled BOOLEAN NOT NULL,
  definition JSON NOT NULL,
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
INSERT IGNORE INTO configurator_archive (vehicle_id,revision,enabled,definition)
  SELECT vehicle_id,revision,enabled,definition FROM vehicle_configurators;

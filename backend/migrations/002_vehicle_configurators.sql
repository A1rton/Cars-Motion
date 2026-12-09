CREATE TABLE IF NOT EXISTS vehicle_configurators (
  vehicle_id VARCHAR(100) PRIMARY KEY,
  model_id VARCHAR(100) NOT NULL,
  version_id VARCHAR(100) NOT NULL,
  model_year INT NOT NULL,
  enabled BOOLEAN NOT NULL DEFAULT FALSE,
  revision INT NOT NULL DEFAULT 1 CHECK (revision > 0),
  definition JSON NOT NULL,
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

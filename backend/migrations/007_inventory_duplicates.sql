-- A retry of a confirmed duplication must return the original receipt.
CREATE TABLE IF NOT EXISTS vehicle_duplicate_receipts (
  owner_id CHAR(36) NOT NULL,
  source_id VARCHAR(100) NOT NULL,
  operation_id CHAR(36) NOT NULL,
  result_id VARCHAR(100) NOT NULL,
  PRIMARY KEY (owner_id, source_id, operation_id),
  FOREIGN KEY (owner_id) REFERENCES administrators(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

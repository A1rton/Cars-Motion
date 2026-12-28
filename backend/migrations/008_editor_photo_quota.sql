-- Keep discarded files recoverable during the normal grace period without
-- counting them toward the employee's active staging allowance.
CREATE TABLE IF NOT EXISTS released_editor_photos (
  photo_id CHAR(36) PRIMARY KEY,
  FOREIGN KEY (photo_id) REFERENCES editor_photos(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS roles (id VARCHAR(100) PRIMARY KEY) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
INSERT INTO roles VALUES ('superadmin'), ('admin'), ('seller') ON DUPLICATE KEY UPDATE id=id;
CREATE TABLE IF NOT EXISTS permissions (id VARCHAR(100) PRIMARY KEY) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
INSERT INTO permissions VALUES ('inventory:read'), ('inventory:write'), ('catalog:write'), ('contact:write'), ('users:write'), ('audit:read') ON DUPLICATE KEY UPDATE id=id;
CREATE TABLE IF NOT EXISTS role_permissions (
  role_id VARCHAR(100),
  permission_id VARCHAR(100),
  PRIMARY KEY (role_id, permission_id),
  FOREIGN KEY (role_id) REFERENCES roles(id),
  FOREIGN KEY (permission_id) REFERENCES permissions(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
INSERT INTO role_permissions SELECT 'superadmin', id FROM permissions ON DUPLICATE KEY UPDATE role_id=role_permissions.role_id;
INSERT INTO role_permissions SELECT 'admin', id FROM permissions WHERE id IN ('inventory:read','inventory:write','catalog:write','contact:write') ON DUPLICATE KEY UPDATE role_id=role_permissions.role_id;
INSERT INTO role_permissions VALUES ('seller','inventory:read') ON DUPLICATE KEY UPDATE role_id=role_permissions.role_id;
CREATE TABLE IF NOT EXISTS administrators (
  id CHAR(36) PRIMARY KEY,
  email VARCHAR(254) NOT NULL UNIQUE CHECK (BINARY email = BINARY LOWER(email)),
  name VARCHAR(120) NOT NULL,
  password_hash text NOT NULL,
  role_id VARCHAR(100) NOT NULL,
  active boolean NOT NULL DEFAULT true,
  must_change_password boolean NOT NULL DEFAULT false,
  revision integer NOT NULL DEFAULT 1,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  FOREIGN KEY (role_id) REFERENCES roles(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS sessions (
  token_hash CHAR(64) PRIMARY KEY,
  administrator_id CHAR(36) NOT NULL,
  csrf_hash CHAR(64) NOT NULL,
  expires_at DATETIME(3) NOT NULL,
  last_seen_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  FOREIGN KEY (administrator_id) REFERENCES administrators(id) ON DELETE CASCADE,
  INDEX sessions_administrator (administrator_id),
  INDEX sessions_expiry (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS login_limits (
  bucket CHAR(64) PRIMARY KEY,
  attempts integer NOT NULL,
  reset_at DATETIME(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS brands (
  id VARCHAR(100) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  revision integer NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
INSERT INTO brands (id,name,sort_order) VALUES
('porsche','Porsche',0),('lexus','Lexus',1),('mercedes-benz','Mercedes-Benz',2),
('alfa-romeo','Alfa Romeo',3),('bmw','BMW',4),('volvo','Volvo',5),
('ds','DS Automobiles',6),('audi','Audi',7),('jeep','Jeep',8),('ford','Ford',9),('volkswagen','Volkswagen',10) ON DUPLICATE KEY UPDATE id=id;
CREATE TABLE IF NOT EXISTS models (
  id VARCHAR(100) PRIMARY KEY,
  brand_id VARCHAR(100) NOT NULL,
  name VARCHAR(120) NOT NULL,
  active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  revision integer NOT NULL DEFAULT 1,
  UNIQUE (brand_id,name),
  FOREIGN KEY (brand_id) REFERENCES brands(id),
  INDEX models_brand (brand_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS versions (
  id VARCHAR(100) PRIMARY KEY,
  model_id VARCHAR(100) NOT NULL,
  name VARCHAR(120) NOT NULL,
  active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  revision integer NOT NULL DEFAULT 1,
  UNIQUE (model_id,name),
  UNIQUE (id,model_id),
  FOREIGN KEY (model_id) REFERENCES models(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS categories (
  id VARCHAR(100) PRIMARY KEY,
  name VARCHAR(120) NOT NULL UNIQUE,
  active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  revision integer NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
INSERT INTO categories (id,name) VALUES ('coupe','Coupé'),('berlina','Berlina'),('compacto','Compacto'),('suv','SUV'),('pickup','Pick-up') ON DUPLICATE KEY UPDATE id=id;
CREATE TABLE IF NOT EXISTS branches (
  id VARCHAR(100) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  address text,
  whatsapp VARCHAR(16) CHECK (whatsapp REGEXP '^[+][1-9][0-9]{7,14}$'),
  hours text,
  active boolean NOT NULL DEFAULT true,
  revision integer NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS vehicles (
  id VARCHAR(100) PRIMARY KEY,
  internal_code VARCHAR(100) NOT NULL UNIQUE,
  model_id VARCHAR(100) NOT NULL,
  version_id VARCHAR(100),
  `condition` VARCHAR(10) NOT NULL CHECK (`condition` IN ('new','used')),
  year integer CHECK (year BETWEEN 1900 AND 2200),
  category_id VARCHAR(100),
  color text,
  branch_id VARCHAR(100),
  price DECIMAL(14,2) CHECK (price >= 0),
  currency CHAR(3) CHECK (currency IN ('ARS','USD')),
  previous_price DECIMAL(14,2) CHECK (previous_price >= 0),
  offer boolean NOT NULL DEFAULT false,
  financing boolean,
  immediate boolean,
  warranty text,
  description text,
  availability VARCHAR(20) NOT NULL DEFAULT 'available' CHECK (availability IN ('available','out_of_stock')),
  publication VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (publication IN ('draft','published','archived')),
  featured boolean NOT NULL DEFAULT false,
  mileage integer CHECK (mileage >= 0),
  unit_state text,
  maintenance text,
  service_records text,
  single_owner boolean,
  observations text,
  specifications JSON NOT NULL DEFAULT (JSON_OBJECT()) CHECK (JSON_TYPE(specifications) = 'OBJECT'),
  revision integer NOT NULL DEFAULT 1,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  FOREIGN KEY (version_id,model_id) REFERENCES versions(id,model_id),
  CHECK ((price IS NULL AND currency IS NULL) OR (price IS NOT NULL AND currency IS NOT NULL)),
  CHECK (previous_price IS NULL OR (price IS NOT NULL AND previous_price >= price)),
  CHECK (availability <> 'out_of_stock' OR immediate IS NULL OR immediate = FALSE),
  FOREIGN KEY (model_id) REFERENCES models(id),
  FOREIGN KEY (category_id) REFERENCES categories(id),
  FOREIGN KEY (branch_id) REFERENCES branches(id),
  INDEX vehicles_public (publication,availability,updated_at),
  INDEX vehicles_model (model_id),
  INDEX vehicles_version (version_id),
  INDEX vehicles_branch (branch_id),
  INDEX vehicles_category (category_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS photos (
  id CHAR(36) PRIMARY KEY,
  vehicle_id VARCHAR(100),
  brand_id VARCHAR(100),
  storage_key VARCHAR(100) NOT NULL UNIQUE,
  alt text NOT NULL,
  real_unit boolean NOT NULL DEFAULT false,
  position integer NOT NULL DEFAULT 0,
  cover boolean NOT NULL DEFAULT false,
  width integer NOT NULL,
  height integer NOT NULL,
  CHECK ((vehicle_id IS NOT NULL) + (brand_id IS NOT NULL) = 1),
  vehicle_cover VARCHAR(100) GENERATED ALWAYS AS (CASE WHEN cover THEN vehicle_id END) STORED,
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE,
  FOREIGN KEY (brand_id) REFERENCES brands(id) ON DELETE CASCADE,
  INDEX photos_vehicle (vehicle_id),
  UNIQUE KEY photos_cover (vehicle_cover),
  UNIQUE KEY photos_brand (brand_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS storage_garbage (
  storage_key VARCHAR(100) PRIMARY KEY,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS contact_settings (
  id boolean PRIMARY KEY DEFAULT true CHECK (id = TRUE),
  business_name VARCHAR(200) NOT NULL DEFAULT '',
  whatsapp VARCHAR(16) CHECK (whatsapp REGEXP '^[+][1-9][0-9]{7,14}$'),
  phone text,
  email text,
  address text,
  hours text,
  message_new VARCHAR(1500) NOT NULL DEFAULT 'Hola, quiero consultar por {marca} {modelo} {version}. {precio} {enlace}',
  message_used VARCHAR(1500) NOT NULL DEFAULT 'Hola, quiero consultar por {marca} {modelo} {version}, {anio}, {kilometraje}. {precio} {enlace}',
  revision integer NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
INSERT INTO contact_settings (id) VALUES (TRUE) ON DUPLICATE KEY UPDATE id=id;
CREATE TABLE IF NOT EXISTS audit_log (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  actor_id CHAR(36),
  action text NOT NULL,
  entity_id text NOT NULL,
  changes JSON NOT NULL DEFAULT (JSON_OBJECT()),
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  FOREIGN KEY (actor_id) REFERENCES administrators(id),
  INDEX audit_recent (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

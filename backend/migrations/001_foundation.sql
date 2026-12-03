CREATE TABLE roles (id text PRIMARY KEY);
INSERT INTO roles VALUES ('superadmin'), ('admin'), ('seller');
CREATE TABLE permissions (id text PRIMARY KEY);
INSERT INTO permissions VALUES ('inventory:read'), ('inventory:write'), ('catalog:write'), ('contact:write'), ('users:write'), ('audit:read');
CREATE TABLE role_permissions (
  role_id text REFERENCES roles(id),
  permission_id text REFERENCES permissions(id),
  PRIMARY KEY (role_id, permission_id)
);
INSERT INTO role_permissions SELECT 'superadmin', id FROM permissions;
INSERT INTO role_permissions SELECT 'admin', id FROM permissions WHERE id IN ('inventory:read','inventory:write','catalog:write','contact:write');
INSERT INTO role_permissions VALUES ('seller','inventory:read');
CREATE TABLE administrators (
  id uuid PRIMARY KEY,
  email text NOT NULL UNIQUE CHECK (email = lower(email)),
  name text NOT NULL,
  password_hash text NOT NULL,
  role_id text NOT NULL REFERENCES roles(id),
  active boolean NOT NULL DEFAULT true,
  must_change_password boolean NOT NULL DEFAULT false,
  revision integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE sessions (
  token_hash text PRIMARY KEY,
  administrator_id uuid NOT NULL REFERENCES administrators(id) ON DELETE CASCADE,
  csrf_hash text NOT NULL,
  expires_at timestamptz NOT NULL,
  last_seen_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX sessions_administrator ON sessions(administrator_id);
CREATE INDEX sessions_expiry ON sessions(expires_at);
CREATE TABLE login_limits (
  key text PRIMARY KEY,
  attempts integer NOT NULL,
  reset_at timestamptz NOT NULL
);
CREATE TABLE brands (
  id text PRIMARY KEY,
  name text NOT NULL,
  active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  revision integer NOT NULL DEFAULT 1
);
INSERT INTO brands (id,name,sort_order) VALUES
('porsche','Porsche',0),('lexus','Lexus',1),('mercedes-benz','Mercedes-Benz',2),
('alfa-romeo','Alfa Romeo',3),('bmw','BMW',4),('volvo','Volvo',5),
('ds','DS Automobiles',6),('audi','Audi',7),('jeep','Jeep',8),('ford','Ford',9),('volkswagen','Volkswagen',10);
CREATE TABLE models (
  id text PRIMARY KEY,
  brand_id text NOT NULL REFERENCES brands(id),
  name text NOT NULL,
  active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  revision integer NOT NULL DEFAULT 1,
  UNIQUE (brand_id,name)
);
CREATE TABLE versions (
  id text PRIMARY KEY,
  model_id text NOT NULL REFERENCES models(id),
  name text NOT NULL,
  active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  revision integer NOT NULL DEFAULT 1,
  UNIQUE (model_id,name),
  UNIQUE (id,model_id)
);
CREATE TABLE categories (
  id text PRIMARY KEY,
  name text NOT NULL UNIQUE,
  active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  revision integer NOT NULL DEFAULT 1
);
INSERT INTO categories (id,name) VALUES ('coupe','Coupé'),('berlina','Berlina'),('compacto','Compacto'),('suv','SUV'),('pickup','Pick-up');
CREATE TABLE branches (
  id text PRIMARY KEY,
  name text NOT NULL,
  address text,
  whatsapp text CHECK (whatsapp ~ '^\+[1-9][0-9]{7,14}$'),
  hours text,
  active boolean NOT NULL DEFAULT true,
  revision integer NOT NULL DEFAULT 1
);
CREATE TABLE vehicles (
  id text PRIMARY KEY,
  internal_code text NOT NULL UNIQUE,
  model_id text NOT NULL REFERENCES models(id),
  version_id text,
  condition text NOT NULL CHECK (condition IN ('new','used')),
  year integer CHECK (year BETWEEN 1900 AND 2200),
  category_id text REFERENCES categories(id),
  color text,
  branch_id text REFERENCES branches(id),
  price numeric(14,2) CHECK (price >= 0),
  currency text CHECK (currency IN ('ARS','USD')),
  previous_price numeric(14,2) CHECK (previous_price >= 0),
  offer boolean NOT NULL DEFAULT false,
  financing boolean,
  immediate boolean,
  warranty text,
  description text,
  availability text NOT NULL DEFAULT 'available' CHECK (availability IN ('available','out_of_stock')),
  publication text NOT NULL DEFAULT 'draft' CHECK (publication IN ('draft','published','archived')),
  featured boolean NOT NULL DEFAULT false,
  mileage integer CHECK (mileage >= 0),
  unit_state text,
  maintenance text,
  service_records text,
  single_owner boolean,
  observations text,
  specifications jsonb NOT NULL DEFAULT '{}' CHECK (jsonb_typeof(specifications) = 'object'),
  revision integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (version_id,model_id) REFERENCES versions(id,model_id),
  CHECK ((price IS NULL AND currency IS NULL) OR (price IS NOT NULL AND currency IS NOT NULL)),
  CHECK (previous_price IS NULL OR (price IS NOT NULL AND previous_price >= price)),
  CHECK (availability <> 'out_of_stock' OR immediate IS DISTINCT FROM true)
);
CREATE INDEX vehicles_public ON vehicles(publication,availability,updated_at DESC);
CREATE INDEX vehicles_model ON vehicles(model_id);
CREATE INDEX vehicles_version ON vehicles(version_id);
CREATE INDEX vehicles_branch ON vehicles(branch_id);
CREATE INDEX vehicles_category ON vehicles(category_id);
CREATE INDEX models_brand ON models(brand_id);
CREATE TABLE photos (
  id uuid PRIMARY KEY,
  vehicle_id text REFERENCES vehicles(id) ON DELETE CASCADE,
  brand_id text REFERENCES brands(id) ON DELETE CASCADE,
  storage_key text NOT NULL UNIQUE,
  alt text NOT NULL,
  real_unit boolean NOT NULL DEFAULT false,
  position integer NOT NULL DEFAULT 0,
  cover boolean NOT NULL DEFAULT false,
  width integer NOT NULL,
  height integer NOT NULL,
  CHECK ((vehicle_id IS NOT NULL)::integer + (brand_id IS NOT NULL)::integer = 1)
);
CREATE INDEX photos_vehicle ON photos(vehicle_id);
CREATE UNIQUE INDEX photos_cover ON photos(vehicle_id) WHERE cover;
CREATE UNIQUE INDEX photos_brand ON photos(brand_id) WHERE brand_id IS NOT NULL;
CREATE TABLE storage_garbage (storage_key text PRIMARY KEY, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE contact_settings (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  business_name text NOT NULL DEFAULT '',
  whatsapp text CHECK (whatsapp ~ '^\+[1-9][0-9]{7,14}$'),
  phone text,
  email text,
  address text,
  hours text,
  message_new text NOT NULL DEFAULT 'Hola, quiero consultar por {marca} {modelo} {version}. {precio} {enlace}',
  message_used text NOT NULL DEFAULT 'Hola, quiero consultar por {marca} {modelo} {version}, {anio}, {kilometraje}. {precio} {enlace}',
  revision integer NOT NULL DEFAULT 1
);
INSERT INTO contact_settings DEFAULT VALUES;
CREATE TABLE audit_log (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  actor_id uuid REFERENCES administrators(id),
  action text NOT NULL,
  entity_id text NOT NULL,
  changes jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX audit_recent ON audit_log(created_at DESC);

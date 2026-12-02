-- Marcio Cars: esquema inicial. Pode ser executado mais de uma vez sem erro.

CREATE TABLE IF NOT EXISTS users (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email         text NOT NULL UNIQUE,
  name          text NOT NULL,
  password_hash text NOT NULL,
  role          text NOT NULL CHECK (role IN ('technical_admin', 'inventory_manager')),
  active        boolean NOT NULL DEFAULT true,
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sessions (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  token_hash text NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS sessions_user_id_idx ON sessions (user_id);
CREATE INDEX IF NOT EXISTS sessions_expires_at_idx ON sessions (expires_at);

CREATE TABLE IF NOT EXISTS vehicles (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug             text NOT NULL UNIQUE,
  brand            text NOT NULL,
  model            text NOT NULL,
  version          text,
  manufacture_year smallint NOT NULL CHECK (manufacture_year BETWEEN 1950 AND 2100),
  model_year       smallint NOT NULL CHECK (model_year BETWEEN 1950 AND 2101),
  price_cents      integer NOT NULL CHECK (price_cents > 0),
  mileage_km       integer NOT NULL CHECK (mileage_km >= 0),
  transmission     text NOT NULL CHECK (transmission IN ('manual', 'automatic', 'automated', 'cvt')),
  fuel             text NOT NULL CHECK (fuel IN ('flex', 'gasoline', 'ethanol', 'diesel', 'hybrid', 'electric', 'gnv')),
  color            text NOT NULL,
  category         text NOT NULL CHECK (category IN ('hatch', 'sedan', 'suv', 'pickup', 'minivan', 'coupe', 'van', 'other')),
  doors            smallint CHECK (doors BETWEEN 2 AND 6),
  engine           text,
  steering         text CHECK (steering IN ('mechanical', 'hydraulic', 'electric', 'electrohydraulic')),
  plate_final      smallint CHECK (plate_final BETWEEN 0 AND 9),
  accepts_trade    boolean NOT NULL DEFAULT false,
  description      text,
  features         text[] NOT NULL DEFAULT '{}',
  olx_url          text,
  city             text NOT NULL DEFAULT 'Salvador, BA',
  status           text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  availability     text NOT NULL DEFAULT 'available' CHECK (availability IN ('available', 'reserved', 'sold')),
  featured         boolean NOT NULL DEFAULT false,
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now(),
  CHECK (model_year BETWEEN manufacture_year AND manufacture_year + 1)
);
CREATE INDEX IF NOT EXISTS vehicles_public_idx ON vehicles (status, availability, created_at DESC);
CREATE INDEX IF NOT EXISTS vehicles_brand_idx ON vehicles (lower(brand));
CREATE INDEX IF NOT EXISTS vehicles_price_idx ON vehicles (price_cents);

CREATE TABLE IF NOT EXISTS vehicle_images (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vehicle_id uuid NOT NULL REFERENCES vehicles (id) ON DELETE CASCADE,
  file_name  text NOT NULL,
  position   integer NOT NULL DEFAULT 0,
  is_cover   boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (vehicle_id, file_name)
);
CREATE INDEX IF NOT EXISTS vehicle_images_vehicle_idx ON vehicle_images (vehicle_id, position);
CREATE UNIQUE INDEX IF NOT EXISTS vehicle_images_one_cover_idx ON vehicle_images (vehicle_id) WHERE is_cover;
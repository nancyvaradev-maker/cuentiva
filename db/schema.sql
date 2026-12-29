CREATE TABLE IF NOT EXISTS studios (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  picture TEXT,
  plan TEXT NOT NULL DEFAULT 'estudio',
  cuit TEXT,
  logo_ext TEXT,
  help_enabled BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE studios ADD COLUMN IF NOT EXISTS help_enabled BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE studios ALTER COLUMN plan SET DEFAULT 'estudio';

CREATE TABLE IF NOT EXISTS clients (
  id TEXT PRIMARY KEY,
  studio_id TEXT NOT NULL REFERENCES studios(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  cuit TEXT,
  email TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS clients_studio_id_idx ON clients (studio_id);

CREATE TABLE IF NOT EXISTS uploads (
  id TEXT PRIMARY KEY,
  client_id TEXT REFERENCES clients(id) ON DELETE SET NULL,
  studio_id TEXT NOT NULL REFERENCES studios(id) ON DELETE CASCADE,
  filename TEXT NOT NULL,
  kind TEXT NOT NULL,
  source TEXT NOT NULL,
  status TEXT NOT NULL,
  error TEXT,
  statements JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS uploads_studio_id_created_at_idx ON uploads (studio_id, created_at DESC);
CREATE INDEX IF NOT EXISTS uploads_client_id_idx ON uploads (client_id);

CREATE TABLE IF NOT EXISTS imputations (
  id TEXT PRIMARY KEY,
  studio_id TEXT NOT NULL REFERENCES studios(id) ON DELETE CASCADE,
  client_id TEXT REFERENCES clients(id) ON DELETE CASCADE,
  pattern TEXT NOT NULL,
  account TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE imputations ADD COLUMN IF NOT EXISTS client_id TEXT REFERENCES clients(id) ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS imputations_studio_id_idx ON imputations (studio_id);
CREATE INDEX IF NOT EXISTS imputations_client_id_idx ON imputations (client_id);
DROP INDEX IF EXISTS imputations_studio_pattern_idx;
CREATE UNIQUE INDEX IF NOT EXISTS imputations_studio_client_pattern_idx
  ON imputations (studio_id, COALESCE(client_id, ''), lower(pattern));

CREATE TABLE IF NOT EXISTS usage_months (
  studio_id TEXT NOT NULL REFERENCES studios(id) ON DELETE CASCADE,
  month TEXT NOT NULL,
  conversions INTEGER NOT NULL DEFAULT 0,
  files INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (studio_id, month)
);

CREATE TABLE IF NOT EXISTS arca_credentials (
  id TEXT PRIMARY KEY,
  studio_id TEXT NOT NULL REFERENCES studios(id) ON DELETE CASCADE,
  client_id TEXT NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  cuit TEXT NOT NULL,
  alias TEXT NOT NULL,
  environment TEXT NOT NULL DEFAULT 'homo',
  punto_venta INTEGER,
  private_key_enc TEXT NOT NULL,
  csr_pem TEXT NOT NULL,
  cert_pem TEXT,
  status TEXT NOT NULL DEFAULT 'csr',
  last_error TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (client_id, environment)
);

CREATE INDEX IF NOT EXISTS arca_credentials_studio_id_idx ON arca_credentials (studio_id);

CREATE TABLE IF NOT EXISTS arca_tickets (
  credential_id TEXT NOT NULL REFERENCES arca_credentials(id) ON DELETE CASCADE,
  service TEXT NOT NULL,
  token TEXT NOT NULL,
  sign TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  PRIMARY KEY (credential_id, service)
);

CREATE TABLE IF NOT EXISTS invoices (
  id TEXT PRIMARY KEY,
  studio_id TEXT NOT NULL REFERENCES studios(id) ON DELETE CASCADE,
  client_id TEXT NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  credential_id TEXT REFERENCES arca_credentials(id) ON DELETE SET NULL,
  environment TEXT NOT NULL,
  cbte_tipo INTEGER NOT NULL,
  punto_venta INTEGER NOT NULL,
  cbte_nro INTEGER,
  concepto INTEGER NOT NULL,
  doc_tipo INTEGER NOT NULL,
  doc_nro TEXT NOT NULL,
  receptor_nombre TEXT,
  condicion_iva_receptor INTEGER NOT NULL,
  fecha TEXT NOT NULL,
  imp_neto NUMERIC(14, 2) NOT NULL,
  imp_iva NUMERIC(14, 2) NOT NULL,
  imp_total NUMERIC(14, 2) NOT NULL,
  iva_id INTEGER,
  cae TEXT,
  cae_vto TEXT,
  status TEXT NOT NULL,
  arca_error TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS invoices_studio_id_created_at_idx ON invoices (studio_id, created_at DESC);
CREATE INDEX IF NOT EXISTS invoices_client_id_idx ON invoices (client_id);

CREATE TABLE IF NOT EXISTS veps (
  id TEXT PRIMARY KEY,
  studio_id TEXT NOT NULL REFERENCES studios(id) ON DELETE CASCADE,
  client_id TEXT NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  cuit TEXT NOT NULL,
  impuesto INTEGER NOT NULL,
  impuesto_label TEXT NOT NULL,
  periodo TEXT NOT NULL,
  importe NUMERIC(14, 2) NOT NULL,
  entidad_pago INTEGER NOT NULL,
  nro_vep TEXT,
  fecha_expiracion TEXT,
  status TEXT NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS veps_studio_id_created_at_idx ON veps (studio_id, created_at DESC);
CREATE INDEX IF NOT EXISTS veps_client_id_idx ON veps (client_id);

CREATE TABLE IF NOT EXISTS vep_schedules (
  id TEXT PRIMARY KEY,
  studio_id TEXT NOT NULL REFERENCES studios(id) ON DELETE CASCADE,
  client_id TEXT NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  impuesto INTEGER NOT NULL,
  impuesto_label TEXT NOT NULL,
  importe NUMERIC(14, 2) NOT NULL,
  entidad_pago INTEGER NOT NULL,
  day_of_month INTEGER NOT NULL,
  active BOOLEAN NOT NULL DEFAULT true,
  last_period TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS vep_schedules_studio_id_idx ON vep_schedules (studio_id);

ALTER TABLE arca_credentials ADD COLUMN IF NOT EXISTS cert_expires_at TIMESTAMPTZ;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS operation_id TEXT;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS issuer_cuit TEXT;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS issuer_name TEXT;
ALTER TABLE veps ADD COLUMN IF NOT EXISTS concepto TEXT;
ALTER TABLE veps ADD COLUMN IF NOT EXISTS subconcepto TEXT;
ALTER TABLE veps ADD COLUMN IF NOT EXISTS vencimiento_obligacion TEXT;
ALTER TABLE veps ADD COLUMN IF NOT EXISTS vencimiento_volante TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS invoices_operation_id_idx
  ON invoices (operation_id)
  WHERE operation_id IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS invoices_authorized_number_idx
  ON invoices (client_id, environment, punto_venta, cbte_tipo, cbte_nro)
  WHERE status = 'authorized' AND cbte_nro IS NOT NULL;

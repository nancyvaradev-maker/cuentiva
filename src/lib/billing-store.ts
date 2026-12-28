import { query } from "@/lib/db";
import type { ArcaEnvironment } from "@/lib/arca/env";

export type CredentialStatus = "csr" | "ready" | "error";
export type InvoiceStatus = "authorized" | "rejected" | "error";
export type VepStatus = "ready" | "generated" | "paid";

export type ArcaCredential = {
  id: string;
  studioId: string;
  clientId: string;
  cuit: string;
  alias: string;
  environment: ArcaEnvironment;
  puntoVenta: number | null;
  csrPem: string;
  hasCertificate: boolean;
  status: CredentialStatus;
  lastError: string | null;
  updatedAt: string;
};

export type Invoice = {
  id: string;
  studioId: string;
  clientId: string;
  environment: ArcaEnvironment;
  cbteTipo: number;
  puntoVenta: number;
  cbteNro: number | null;
  concepto: number;
  docTipo: number;
  docNro: string;
  receptorNombre: string | null;
  condicionIvaReceptor: number;
  fecha: string;
  impNeto: number;
  impIva: number;
  impTotal: number;
  ivaId: number | null;
  cae: string | null;
  caeVto: string | null;
  status: InvoiceStatus;
  arcaError: string | null;
  createdAt: string;
};

export type Vep = {
  id: string;
  studioId: string;
  clientId: string;
  cuit: string;
  impuesto: number;
  impuestoLabel: string;
  periodo: string;
  importe: number;
  entidadPago: number;
  nroVep: string | null;
  fechaExpiracion: string | null;
  status: VepStatus;
  notes: string | null;
  createdAt: string;
};

export type VepSchedule = {
  id: string;
  studioId: string;
  clientId: string;
  impuesto: number;
  impuestoLabel: string;
  importe: number;
  entidadPago: number;
  dayOfMonth: number;
  active: boolean;
  lastPeriod: string | null;
  createdAt: string;
};

type CredentialRow = {
  id: string;
  studio_id: string;
  client_id: string;
  cuit: string;
  alias: string;
  environment: ArcaEnvironment;
  punto_venta: number | null;
  private_key_enc: string;
  csr_pem: string;
  cert_pem: string | null;
  status: CredentialStatus;
  last_error: string | null;
  updated_at: Date | string;
};

type InvoiceRow = {
  id: string;
  studio_id: string;
  client_id: string;
  environment: ArcaEnvironment;
  cbte_tipo: number;
  punto_venta: number;
  cbte_nro: number | null;
  concepto: number;
  doc_tipo: number;
  doc_nro: string;
  receptor_nombre: string | null;
  condicion_iva_receptor: number;
  fecha: string;
  imp_neto: string | number;
  imp_iva: string | number;
  imp_total: string | number;
  iva_id: number | null;
  cae: string | null;
  cae_vto: string | null;
  status: InvoiceStatus;
  arca_error: string | null;
  created_at: Date | string;
};

type VepRow = {
  id: string;
  studio_id: string;
  client_id: string;
  cuit: string;
  impuesto: number;
  impuesto_label: string;
  periodo: string;
  importe: string | number;
  entidad_pago: number;
  nro_vep: string | null;
  fecha_expiracion: string | null;
  status: VepStatus;
  notes: string | null;
  created_at: Date | string;
};

type ScheduleRow = {
  id: string;
  studio_id: string;
  client_id: string;
  impuesto: number;
  impuesto_label: string;
  importe: string | number;
  entidad_pago: number;
  day_of_month: number;
  active: boolean;
  last_period: string | null;
  created_at: Date | string;
};

function iso(value: Date | string) {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function money(value: string | number) {
  return Number(value);
}

function createId(prefix: string) {
  return `${prefix}_${crypto.randomUUID().replace(/-/g, "").slice(0, 10)}`;
}

function mapCredential(row: CredentialRow): ArcaCredential {
  return {
    id: row.id,
    studioId: row.studio_id,
    clientId: row.client_id,
    cuit: row.cuit,
    alias: row.alias,
    environment: row.environment,
    puntoVenta: row.punto_venta,
    csrPem: row.csr_pem,
    hasCertificate: Boolean(row.cert_pem),
    status: row.status,
    lastError: row.last_error,
    updatedAt: iso(row.updated_at),
  };
}

function mapInvoice(row: InvoiceRow): Invoice {
  return {
    id: row.id,
    studioId: row.studio_id,
    clientId: row.client_id,
    environment: row.environment,
    cbteTipo: row.cbte_tipo,
    puntoVenta: row.punto_venta,
    cbteNro: row.cbte_nro,
    concepto: row.concepto,
    docTipo: row.doc_tipo,
    docNro: row.doc_nro,
    receptorNombre: row.receptor_nombre,
    condicionIvaReceptor: row.condicion_iva_receptor,
    fecha: row.fecha,
    impNeto: money(row.imp_neto),
    impIva: money(row.imp_iva),
    impTotal: money(row.imp_total),
    ivaId: row.iva_id,
    cae: row.cae,
    caeVto: row.cae_vto,
    status: row.status,
    arcaError: row.arca_error,
    createdAt: iso(row.created_at),
  };
}

function mapVep(row: VepRow): Vep {
  return {
    id: row.id,
    studioId: row.studio_id,
    clientId: row.client_id,
    cuit: row.cuit,
    impuesto: row.impuesto,
    impuestoLabel: row.impuesto_label,
    periodo: row.periodo,
    importe: money(row.importe),
    entidadPago: row.entidad_pago,
    nroVep: row.nro_vep,
    fechaExpiracion: row.fecha_expiracion,
    status: row.status,
    notes: row.notes,
    createdAt: iso(row.created_at),
  };
}

function mapSchedule(row: ScheduleRow): VepSchedule {
  return {
    id: row.id,
    studioId: row.studio_id,
    clientId: row.client_id,
    impuesto: row.impuesto,
    impuestoLabel: row.impuesto_label,
    importe: money(row.importe),
    entidadPago: row.entidad_pago,
    dayOfMonth: row.day_of_month,
    active: row.active,
    lastPeriod: row.last_period,
    createdAt: iso(row.created_at),
  };
}

export async function getCredential(studioId: string, clientId: string, environment: ArcaEnvironment) {
  const result = await query<CredentialRow>(
    "SELECT * FROM arca_credentials WHERE studio_id = $1 AND client_id = $2 AND environment = $3",
    [studioId, clientId, environment],
  );
  return result.rows[0] ?? null;
}

export async function listCredentials(studioId: string, environment: ArcaEnvironment): Promise<ArcaCredential[]> {
  const result = await query<CredentialRow>(
    "SELECT * FROM arca_credentials WHERE studio_id = $1 AND environment = $2 ORDER BY updated_at DESC",
    [studioId, environment],
  );
  return result.rows.map(mapCredential);
}

export async function saveCredentialDraft(input: {
  studioId: string;
  clientId: string;
  cuit: string;
  alias: string;
  environment: ArcaEnvironment;
  privateKeyEnc: string;
  csrPem: string;
}): Promise<ArcaCredential> {
  const existing = await getCredential(input.studioId, input.clientId, input.environment);
  if (existing) {
    const updated = await query<CredentialRow>(
      `UPDATE arca_credentials
       SET cuit = $4, alias = $5, private_key_enc = $6, csr_pem = $7, cert_pem = NULL,
           status = 'csr', last_error = NULL, updated_at = now()
       WHERE id = $1 AND studio_id = $2 AND client_id = $3
       RETURNING *`,
      [
        existing.id,
        input.studioId,
        input.clientId,
        input.cuit,
        input.alias,
        input.privateKeyEnc,
        input.csrPem,
      ],
    );
    await query("DELETE FROM arca_tickets WHERE credential_id = $1", [existing.id]);
    return mapCredential(updated.rows[0]);
  }

  const created = await query<CredentialRow>(
    `INSERT INTO arca_credentials (
       id, studio_id, client_id, cuit, alias, environment, private_key_enc, csr_pem, status
     ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'csr')
     RETURNING *`,
    [
      createId("arc"),
      input.studioId,
      input.clientId,
      input.cuit,
      input.alias,
      input.environment,
      input.privateKeyEnc,
      input.csrPem,
    ],
  );
  return mapCredential(created.rows[0]);
}

export async function saveCertificate(input: {
  studioId: string;
  clientId: string;
  environment: ArcaEnvironment;
  certPem: string;
  puntoVenta: number | null;
}): Promise<ArcaCredential | null> {
  const result = await query<CredentialRow>(
    `UPDATE arca_credentials
     SET cert_pem = $4, punto_venta = COALESCE($5, punto_venta), status = 'ready',
         last_error = NULL, updated_at = now()
     WHERE studio_id = $1 AND client_id = $2 AND environment = $3
     RETURNING *`,
    [input.studioId, input.clientId, input.environment, input.certPem, input.puntoVenta],
  );
  if (result.rows[0]) {
    await query("DELETE FROM arca_tickets WHERE credential_id = $1", [result.rows[0].id]);
  }
  return result.rows[0] ? mapCredential(result.rows[0]) : null;
}

export async function savePuntoVenta(
  studioId: string,
  clientId: string,
  environment: ArcaEnvironment,
  puntoVenta: number,
): Promise<ArcaCredential | null> {
  const result = await query<CredentialRow>(
    `UPDATE arca_credentials
     SET punto_venta = $4, updated_at = now()
     WHERE studio_id = $1 AND client_id = $2 AND environment = $3
     RETURNING *`,
    [studioId, clientId, environment, puntoVenta],
  );
  return result.rows[0] ? mapCredential(result.rows[0]) : null;
}

export async function markCredentialError(
  credentialId: string,
  message: string,
): Promise<void> {
  await query(
    "UPDATE arca_credentials SET status = 'error', last_error = $2, updated_at = now() WHERE id = $1",
    [credentialId, message],
  );
}

export async function getTicket(credentialId: string, service: string) {
  const result = await query<{ token: string; sign: string; expires_at: Date | string }>(
    "SELECT token, sign, expires_at FROM arca_tickets WHERE credential_id = $1 AND service = $2",
    [credentialId, service],
  );
  const row = result.rows[0];
  if (!row) return null;
  const expiresAt = row.expires_at instanceof Date ? row.expires_at : new Date(row.expires_at);
  if (expiresAt.getTime() <= Date.now() + 60_000) return null;
  return { token: row.token, sign: row.sign, expiresAt };
}

export async function saveTicket(
  credentialId: string,
  service: string,
  ticket: { token: string; sign: string; expiresAt: Date },
) {
  await query(
    `INSERT INTO arca_tickets (credential_id, service, token, sign, expires_at)
     VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (credential_id, service)
     DO UPDATE SET token = EXCLUDED.token, sign = EXCLUDED.sign, expires_at = EXCLUDED.expires_at`,
    [credentialId, service, ticket.token, ticket.sign, ticket.expiresAt.toISOString()],
  );
}

export async function listInvoices(studioId: string): Promise<Invoice[]> {
  const result = await query<InvoiceRow>(
    "SELECT * FROM invoices WHERE studio_id = $1 ORDER BY created_at DESC LIMIT 50",
    [studioId],
  );
  return result.rows.map(mapInvoice);
}

export async function saveInvoice(
  invoice: Omit<Invoice, "id" | "createdAt"> & { credentialId: string | null },
): Promise<Invoice> {
  const result = await query<InvoiceRow>(
    `INSERT INTO invoices (
       id, studio_id, client_id, credential_id, environment, cbte_tipo, punto_venta, cbte_nro,
       concepto, doc_tipo, doc_nro, receptor_nombre, condicion_iva_receptor, fecha,
       imp_neto, imp_iva, imp_total, iva_id, cae, cae_vto, status, arca_error
     ) VALUES (
       $1, $2, $3, $4, $5, $6, $7, $8,
       $9, $10, $11, $12, $13, $14,
       $15, $16, $17, $18, $19, $20, $21, $22
     ) RETURNING *`,
    [
      createId("fac"),
      invoice.studioId,
      invoice.clientId,
      invoice.credentialId,
      invoice.environment,
      invoice.cbteTipo,
      invoice.puntoVenta,
      invoice.cbteNro,
      invoice.concepto,
      invoice.docTipo,
      invoice.docNro,
      invoice.receptorNombre,
      invoice.condicionIvaReceptor,
      invoice.fecha,
      invoice.impNeto,
      invoice.impIva,
      invoice.impTotal,
      invoice.ivaId,
      invoice.cae,
      invoice.caeVto,
      invoice.status,
      invoice.arcaError,
    ],
  );
  return mapInvoice(result.rows[0]);
}

export async function listVeps(studioId: string): Promise<Vep[]> {
  const result = await query<VepRow>("SELECT * FROM veps WHERE studio_id = $1 ORDER BY created_at DESC LIMIT 80", [
    studioId,
  ]);
  return result.rows.map(mapVep);
}

export async function createVep(input: Omit<Vep, "id" | "createdAt" | "nroVep" | "fechaExpiracion" | "status"> & {
  status?: VepStatus;
}): Promise<Vep> {
  const result = await query<VepRow>(
    `INSERT INTO veps (
       id, studio_id, client_id, cuit, impuesto, impuesto_label, periodo, importe, entidad_pago, status, notes
     ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
     RETURNING *`,
    [
      createId("vep"),
      input.studioId,
      input.clientId,
      input.cuit,
      input.impuesto,
      input.impuestoLabel,
      input.periodo,
      input.importe,
      input.entidadPago,
      input.status ?? "ready",
      input.notes,
    ],
  );
  return mapVep(result.rows[0]);
}

export async function updateVep(
  studioId: string,
  vepId: string,
  patch: { nroVep?: string; fechaExpiracion?: string | null; status?: VepStatus; notes?: string | null },
): Promise<Vep | null> {
  const current = await query<VepRow>("SELECT * FROM veps WHERE id = $1 AND studio_id = $2", [vepId, studioId]);
  if (!current.rows[0]) return null;
  const row = current.rows[0];
  const result = await query<VepRow>(
    `UPDATE veps
     SET nro_vep = $3, fecha_expiracion = $4, status = $5, notes = $6
     WHERE id = $1 AND studio_id = $2
     RETURNING *`,
    [
      vepId,
      studioId,
      patch.nroVep ?? row.nro_vep,
      patch.fechaExpiracion === undefined ? row.fecha_expiracion : patch.fechaExpiracion,
      patch.status ?? row.status,
      patch.notes === undefined ? row.notes : patch.notes,
    ],
  );
  return result.rows[0] ? mapVep(result.rows[0]) : null;
}

export async function listSchedules(studioId: string): Promise<VepSchedule[]> {
  const result = await query<ScheduleRow>(
    "SELECT * FROM vep_schedules WHERE studio_id = $1 ORDER BY day_of_month, created_at DESC",
    [studioId],
  );
  return result.rows.map(mapSchedule);
}

export async function createSchedule(
  input: Omit<VepSchedule, "id" | "createdAt" | "active" | "lastPeriod">,
): Promise<VepSchedule> {
  const result = await query<ScheduleRow>(
    `INSERT INTO vep_schedules (
       id, studio_id, client_id, impuesto, impuesto_label, importe, entidad_pago, day_of_month
     ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING *`,
    [
      createId("sch"),
      input.studioId,
      input.clientId,
      input.impuesto,
      input.impuestoLabel,
      input.importe,
      input.entidadPago,
      input.dayOfMonth,
    ],
  );
  return mapSchedule(result.rows[0]);
}

export async function markSchedulePeriod(studioId: string, scheduleId: string, period: string) {
  await query("UPDATE vep_schedules SET last_period = $3 WHERE id = $1 AND studio_id = $2", [
    scheduleId,
    studioId,
    period,
  ]);
}

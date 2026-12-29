import { advisoryLockKey, query, withTransaction } from "@/lib/db";
import { decryptSecret, encryptSecret } from "@/lib/arca/secrets";
import type { ArcaEnvironment } from "@/lib/arca/env";
import { mapVepStatus, type VepStatus } from "@/lib/vep-status";

export type CredentialStatus = "csr" | "ready" | "error";
export type InvoiceStatus = "draft" | "processing" | "authorized" | "rejected" | "unknown" | "error";
export type { VepStatus };
export { mapVepStatus };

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
  certExpiresAt: string | null;
  status: CredentialStatus;
  lastError: string | null;
  updatedAt: string;
};

export type Invoice = {
  id: string;
  studioId: string;
  clientId: string;
  environment: ArcaEnvironment;
  operationId: string | null;
  issuerCuit: string | null;
  issuerName: string | null;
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
  concepto: string | null;
  subconcepto: string | null;
  periodo: string;
  importe: number;
  entidadPago: number;
  nroVep: string | null;
  fechaExpiracion: string | null;
  vencimientoObligacion: string | null;
  vencimientoVolante: string | null;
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
  cert_expires_at: Date | string | null;
  status: CredentialStatus;
  last_error: string | null;
  updated_at: Date | string;
};

type InvoiceRow = {
  id: string;
  studio_id: string;
  client_id: string;
  environment: ArcaEnvironment;
  operation_id: string | null;
  issuer_cuit: string | null;
  issuer_name: string | null;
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
  concepto: string | null;
  subconcepto: string | null;
  periodo: string;
  importe: string | number;
  entidad_pago: number;
  nro_vep: string | null;
  fecha_expiracion: string | null;
  vencimiento_obligacion: string | null;
  vencimiento_volante: string | null;
  status: string;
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
    certExpiresAt: row.cert_expires_at ? iso(row.cert_expires_at) : null,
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
    operationId: row.operation_id,
    issuerCuit: row.issuer_cuit,
    issuerName: row.issuer_name,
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
    concepto: row.concepto,
    subconcepto: row.subconcepto,
    periodo: row.periodo,
    importe: money(row.importe),
    entidadPago: row.entidad_pago,
    nroVep: row.nro_vep,
    fechaExpiracion: row.fecha_expiracion,
    vencimientoObligacion: row.vencimiento_obligacion,
    vencimientoVolante: row.vencimiento_volante,
    status: mapVepStatus(row.status),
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
           cert_expires_at = NULL, status = 'csr', last_error = NULL, updated_at = now()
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
  certExpiresAt: Date;
  puntoVenta: number | null;
}): Promise<ArcaCredential | null> {
  const result = await query<CredentialRow>(
    `UPDATE arca_credentials
     SET cert_pem = $4, cert_expires_at = $5, punto_venta = COALESCE($6, punto_venta), status = 'ready',
         last_error = NULL, updated_at = now()
     WHERE studio_id = $1 AND client_id = $2 AND environment = $3
     RETURNING *`,
    [
      input.studioId,
      input.clientId,
      input.environment,
      input.certPem,
      input.certExpiresAt.toISOString(),
      input.puntoVenta,
    ],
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

function readTicketField(value: string) {
  try {
    return decryptSecret(value);
  } catch {
    return value;
  }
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
  return { token: readTicketField(row.token), sign: readTicketField(row.sign), expiresAt };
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
    [credentialId, service, encryptSecret(ticket.token), encryptSecret(ticket.sign), ticket.expiresAt.toISOString()],
  );
}

export async function listInvoices(studioId: string): Promise<Invoice[]> {
  const result = await query<InvoiceRow>(
    "SELECT * FROM invoices WHERE studio_id = $1 ORDER BY created_at DESC LIMIT 50",
    [studioId],
  );
  return result.rows.map(mapInvoice);
}

export async function getInvoice(studioId: string, invoiceId: string): Promise<Invoice | null> {
  const result = await query<InvoiceRow>("SELECT * FROM invoices WHERE id = $1 AND studio_id = $2", [
    invoiceId,
    studioId,
  ]);
  return result.rows[0] ? mapInvoice(result.rows[0]) : null;
}

export async function getInvoiceByOperation(studioId: string, operationId: string): Promise<Invoice | null> {
  const result = await query<InvoiceRow>("SELECT * FROM invoices WHERE studio_id = $1 AND operation_id = $2", [
    studioId,
    operationId,
  ]);
  return result.rows[0] ? mapInvoice(result.rows[0]) : null;
}

export async function listUnknownInvoices(
  studioId: string,
  clientId: string,
  environment: ArcaEnvironment,
  puntoVenta: number,
  cbteTipo: number,
): Promise<Invoice[]> {
  const result = await query<InvoiceRow>(
    `SELECT * FROM invoices
     WHERE studio_id = $1 AND client_id = $2 AND environment = $3
       AND punto_venta = $4 AND cbte_tipo = $5 AND status IN ('processing', 'unknown')
     ORDER BY created_at`,
    [studioId, clientId, environment, puntoVenta, cbteTipo],
  );
  return result.rows.map(mapInvoice);
}

export async function saveInvoice(
  invoice: Omit<Invoice, "id" | "createdAt"> & { credentialId: string | null },
): Promise<Invoice> {
  const result = await query<InvoiceRow>(
    `INSERT INTO invoices (
       id, studio_id, client_id, credential_id, environment, operation_id, issuer_cuit, issuer_name,
       cbte_tipo, punto_venta, cbte_nro, concepto, doc_tipo, doc_nro, receptor_nombre,
       condicion_iva_receptor, fecha, imp_neto, imp_iva, imp_total, iva_id, cae, cae_vto, status, arca_error
     ) VALUES (
       $1, $2, $3, $4, $5, $6, $7, $8,
       $9, $10, $11, $12, $13, $14, $15,
       $16, $17, $18, $19, $20, $21, $22, $23, $24, $25
     ) RETURNING *`,
    [
      createId("fac"),
      invoice.studioId,
      invoice.clientId,
      invoice.credentialId,
      invoice.environment,
      invoice.operationId,
      invoice.issuerCuit,
      invoice.issuerName,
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

export async function updateInvoice(
  studioId: string,
  invoiceId: string,
  patch: Partial<Pick<Invoice, "cbteNro" | "cae" | "caeVto" | "status" | "arcaError" | "puntoVenta">> & {
    credentialId?: string | null;
  },
): Promise<Invoice | null> {
  const current = await getInvoice(studioId, invoiceId);
  if (!current) return null;
  const result = await query<InvoiceRow>(
    `UPDATE invoices
     SET cbte_nro = $3, cae = $4, cae_vto = $5, status = $6, arca_error = $7,
         punto_venta = $8, credential_id = COALESCE($9, credential_id)
     WHERE id = $1 AND studio_id = $2
     RETURNING *`,
    [
      invoiceId,
      studioId,
      patch.cbteNro === undefined ? current.cbteNro : patch.cbteNro,
      patch.cae === undefined ? current.cae : patch.cae,
      patch.caeVto === undefined ? current.caeVto : patch.caeVto,
      patch.status ?? current.status,
      patch.arcaError === undefined ? current.arcaError : patch.arcaError,
      patch.puntoVenta ?? current.puntoVenta,
      patch.credentialId ?? null,
    ],
  );
  return result.rows[0] ? mapInvoice(result.rows[0]) : null;
}

export async function reserveInvoiceNumber(input: {
  studioId: string;
  clientId: string;
  environment: ArcaEnvironment;
  puntoVenta: number;
  cbteTipo: number;
  lastAuthorized: number;
  invoice: Omit<Invoice, "id" | "createdAt" | "cbteNro" | "status" | "cae" | "caeVto" | "arcaError"> & {
    credentialId: string | null;
  };
}): Promise<Invoice> {
  return withTransaction(async (client) => {
    await client.query("SELECT pg_advisory_xact_lock($1)", [
      advisoryLockKey(`${input.clientId}:${input.environment}:${input.puntoVenta}:${input.cbteTipo}`),
    ]);
    const local = await client.query<{ max: number | null }>(
      `SELECT MAX(cbte_nro)::int AS max
       FROM invoices
       WHERE client_id = $1 AND environment = $2 AND punto_venta = $3 AND cbte_tipo = $4
         AND status IN ('processing', 'authorized', 'unknown') AND cbte_nro IS NOT NULL`,
      [input.clientId, input.environment, input.puntoVenta, input.cbteTipo],
    );
    const next = Math.max(input.lastAuthorized, local.rows[0]?.max ?? 0) + 1;
    const result = await client.query<InvoiceRow>(
      `INSERT INTO invoices (
         id, studio_id, client_id, credential_id, environment, operation_id, issuer_cuit, issuer_name,
         cbte_tipo, punto_venta, cbte_nro, concepto, doc_tipo, doc_nro, receptor_nombre,
         condicion_iva_receptor, fecha, imp_neto, imp_iva, imp_total, iva_id, cae, cae_vto, status, arca_error
       ) VALUES (
         $1, $2, $3, $4, $5, $6, $7, $8,
         $9, $10, $11, $12, $13, $14, $15,
         $16, $17, $18, $19, $20, $21, NULL, NULL, 'processing', NULL
       ) RETURNING *`,
      [
        createId("fac"),
        input.invoice.studioId,
        input.invoice.clientId,
        input.invoice.credentialId,
        input.invoice.environment,
        input.invoice.operationId,
        input.invoice.issuerCuit,
        input.invoice.issuerName,
        input.invoice.cbteTipo,
        input.puntoVenta,
        next,
        input.invoice.concepto,
        input.invoice.docTipo,
        input.invoice.docNro,
        input.invoice.receptorNombre,
        input.invoice.condicionIvaReceptor,
        input.invoice.fecha,
        input.invoice.impNeto,
        input.invoice.impIva,
        input.invoice.impTotal,
        input.invoice.ivaId,
      ],
    );
    return mapInvoice(result.rows[0]);
  });
}

export async function listVeps(studioId: string): Promise<Vep[]> {
  const result = await query<VepRow>("SELECT * FROM veps WHERE studio_id = $1 ORDER BY created_at DESC LIMIT 80", [
    studioId,
  ]);
  return result.rows.map(mapVep);
}

export async function createVep(
  input: Omit<Vep, "id" | "createdAt" | "nroVep" | "fechaExpiracion" | "status"> & {
    status?: VepStatus;
  },
): Promise<Vep> {
  const result = await query<VepRow>(
    `INSERT INTO veps (
       id, studio_id, client_id, cuit, impuesto, impuesto_label, concepto, subconcepto, periodo, importe,
       entidad_pago, vencimiento_obligacion, vencimiento_volante, status, notes
     ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
     RETURNING *`,
    [
      createId("vep"),
      input.studioId,
      input.clientId,
      input.cuit,
      input.impuesto,
      input.impuestoLabel,
      input.concepto,
      input.subconcepto,
      input.periodo,
      input.importe,
      input.entidadPago,
      input.vencimientoObligacion,
      input.vencimientoVolante,
      input.status ?? "prepared",
      input.notes,
    ],
  );
  return mapVep(result.rows[0]);
}

export async function getVep(studioId: string, vepId: string): Promise<Vep | null> {
  const result = await query<VepRow>("SELECT * FROM veps WHERE id = $1 AND studio_id = $2", [vepId, studioId]);
  return result.rows[0] ? mapVep(result.rows[0]) : null;
}

export async function updateVep(
  studioId: string,
  vepId: string,
  patch: {
    nroVep?: string;
    fechaExpiracion?: string | null;
    vencimientoVolante?: string | null;
    status?: VepStatus;
    notes?: string | null;
  },
): Promise<Vep | null> {
  const current = await query<VepRow>("SELECT * FROM veps WHERE id = $1 AND studio_id = $2", [vepId, studioId]);
  if (!current.rows[0]) return null;
  const row = current.rows[0];
  const result = await query<VepRow>(
    `UPDATE veps
     SET nro_vep = $3, fecha_expiracion = $4, vencimiento_volante = $5, status = $6, notes = $7
     WHERE id = $1 AND studio_id = $2
     RETURNING *`,
    [
      vepId,
      studioId,
      patch.nroVep ?? row.nro_vep,
      patch.fechaExpiracion === undefined ? row.fecha_expiracion : patch.fechaExpiracion,
      patch.vencimientoVolante === undefined ? row.vencimiento_volante : patch.vencimientoVolante,
      patch.status ?? mapVepStatus(row.status),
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

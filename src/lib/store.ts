import path from "node:path";

import { query } from "@/lib/db";
import type { PlanId, StatementKind, StatementResult } from "@/lib/types";

export type LogoExt = "png" | "jpg" | "webp";

export type Studio = {
  id: string;
  email: string;
  name: string;
  picture: string | null;
  plan: PlanId;
  cuit: string | null;
  logoExt: LogoExt | null;
  helpEnabled: boolean;
  createdAt: string;
};

export type Client = {
  id: string;
  studioId: string;
  name: string;
  cuit: string | null;
  email: string | null;
  createdAt: string;
};

export type UploadSource = "portal" | "manual";

export type ClientUpload = {
  id: string;
  clientId: string | null;
  studioId: string;
  filename: string;
  kind: StatementKind;
  source: UploadSource;
  status: "ok" | "error";
  error: string | null;
  statements: StatementResult[];
  createdAt: string;
};

export type Imputation = {
  id: string;
  studioId: string;
  clientId: string | null;
  pattern: string;
  account: string;
  createdAt: string;
};

export type UsageMonth = {
  studioId: string;
  month: string;
  conversions: number;
  files: number;
};

export const LOGO_DIR = path.join(process.cwd(), "data", "logos");
export const TRIAL_CONVERSIONS = 5;

type StudioRow = {
  id: string;
  email: string;
  name: string;
  picture: string | null;
  plan: PlanId;
  cuit: string | null;
  logo_ext: LogoExt | null;
  help_enabled: boolean | null;
  created_at: Date | string;
};

type ClientRow = {
  id: string;
  studio_id: string;
  name: string;
  cuit: string | null;
  email: string | null;
  created_at: Date | string;
};

type UploadRow = {
  id: string;
  client_id: string | null;
  studio_id: string;
  filename: string;
  kind: StatementKind;
  source: UploadSource;
  status: "ok" | "error";
  error: string | null;
  statements: StatementResult[] | string;
  created_at: Date | string;
};

type ImputationRow = {
  id: string;
  studio_id: string;
  client_id: string | null;
  pattern: string;
  account: string;
  created_at: Date | string;
};

function iso(value: Date | string) {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function mapStudio(row: StudioRow): Studio {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    picture: row.picture,
    plan: row.plan,
    cuit: row.cuit,
    logoExt: row.logo_ext,
    helpEnabled: row.help_enabled !== false,
    createdAt: iso(row.created_at),
  };
}

function mapClient(row: ClientRow): Client {
  return {
    id: row.id,
    studioId: row.studio_id,
    name: row.name,
    cuit: row.cuit,
    email: row.email,
    createdAt: iso(row.created_at),
  };
}

function mapUpload(row: UploadRow): ClientUpload {
  return {
    id: row.id,
    clientId: row.client_id,
    studioId: row.studio_id,
    filename: row.filename,
    kind: row.kind,
    source: row.source,
    status: row.status,
    error: row.error,
    statements: typeof row.statements === "string" ? (JSON.parse(row.statements) as StatementResult[]) : row.statements,
    createdAt: iso(row.created_at),
  };
}

function mapImputation(row: ImputationRow): Imputation {
  return {
    id: row.id,
    studioId: row.studio_id,
    clientId: row.client_id ?? null,
    pattern: row.pattern,
    account: row.account,
    createdAt: iso(row.created_at),
  };
}

export async function upsertStudio(input: {
  email: string;
  name: string;
  picture?: string | null;
}): Promise<Studio> {
  const existing = await query<StudioRow>("SELECT * FROM studios WHERE email = $1", [input.email]);
  if (existing.rows[0]) {
    const updated = await query<StudioRow>(
      `UPDATE studios
       SET name = $2, picture = COALESCE($3, picture)
       WHERE email = $1
       RETURNING *`,
      [input.email, input.name, input.picture ?? null],
    );
    return mapStudio(updated.rows[0]);
  }

  const created = await query<StudioRow>(
    `INSERT INTO studios (id, email, name, picture, plan)
     VALUES ($1, $2, $3, $4, 'estudio')
     RETURNING *`,
    [createId("est"), input.email, input.name, input.picture ?? null],
  );
  return mapStudio(created.rows[0]);
}

export async function getStudio(id: string): Promise<Studio | null> {
  const result = await query<StudioRow>("SELECT * FROM studios WHERE id = $1", [id]);
  return result.rows[0] ? mapStudio(result.rows[0]) : null;
}

export async function setStudioPlan(studioId: string, plan: PlanId): Promise<Studio | null> {
  const result = await query<StudioRow>("UPDATE studios SET plan = $2 WHERE id = $1 RETURNING *", [studioId, plan]);
  return result.rows[0] ? mapStudio(result.rows[0]) : null;
}

export async function updateStudio(
  studioId: string,
  patch: { name?: string; cuit?: string | null; logoExt?: LogoExt | null; helpEnabled?: boolean },
): Promise<Studio | null> {
  const current = await getStudio(studioId);
  if (!current) return null;

  const result = await query<StudioRow>(
    `UPDATE studios
     SET name = $2, cuit = $3, logo_ext = $4, help_enabled = $5
     WHERE id = $1
     RETURNING *`,
    [
      studioId,
      patch.name !== undefined ? patch.name : current.name,
      patch.cuit !== undefined ? patch.cuit : current.cuit,
      patch.logoExt !== undefined ? patch.logoExt : current.logoExt,
      patch.helpEnabled !== undefined ? patch.helpEnabled : current.helpEnabled,
    ],
  );
  return result.rows[0] ? mapStudio(result.rows[0]) : null;
}

export function hasPortal(plan: PlanId): boolean {
  return plan !== "prueba";
}

export function hasCowork(plan: PlanId): boolean {
  return plan === "estudio" || plan === "cowork";
}

export function currentMonth(): string {
  return new Date().toISOString().slice(0, 7);
}

export async function getUsage(studioId: string): Promise<UsageMonth> {
  const month = currentMonth();
  const result = await query<{ studio_id: string; month: string; conversions: number; files: number }>(
    "SELECT studio_id, month, conversions, files FROM usage_months WHERE studio_id = $1 AND month = $2",
    [studioId, month],
  );
  const row = result.rows[0];
  return row
    ? { studioId: row.studio_id, month: row.month, conversions: row.conversions, files: row.files }
    : { studioId, month, conversions: 0, files: 0 };
}

export async function remainingCredits(studio: Studio): Promise<number | null> {
  if (studio.plan !== "prueba") return null;
  const usage = await getUsage(studio.id);
  return Math.max(0, TRIAL_CONVERSIONS - usage.conversions);
}

export async function consumeConversion(studioId: string, files: number): Promise<void> {
  await query(
    `INSERT INTO usage_months (studio_id, month, conversions, files)
     VALUES ($1, $2, 1, $3)
     ON CONFLICT (studio_id, month)
     DO UPDATE SET conversions = usage_months.conversions + 1, files = usage_months.files + EXCLUDED.files`,
    [studioId, currentMonth(), files],
  );
}

export async function listClients(studioId: string): Promise<(Client & { uploads: number; lastUploadAt: string | null })[]> {
  const result = await query<ClientRow & { uploads: string | number; last_upload_at: Date | string | null }>(
    `SELECT c.*,
            COUNT(u.id)::int AS uploads,
            MAX(u.created_at) AS last_upload_at
     FROM clients c
     LEFT JOIN uploads u ON u.client_id = c.id
     WHERE c.studio_id = $1
     GROUP BY c.id
     ORDER BY c.created_at DESC`,
    [studioId],
  );

  return result.rows.map((row) => ({
    ...mapClient(row),
    uploads: Number(row.uploads),
    lastUploadAt: row.last_upload_at ? iso(row.last_upload_at) : null,
  }));
}

export async function createClient(
  studioId: string,
  input: { name: string; cuit?: string | null; email?: string | null },
): Promise<Client> {
  const result = await query<ClientRow>(
    `INSERT INTO clients (id, studio_id, name, cuit, email)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [createId("cli"), studioId, input.name.trim(), input.cuit ?? null, input.email ?? null],
  );
  return mapClient(result.rows[0]);
}

export async function getClient(id: string): Promise<Client | null> {
  const result = await query<ClientRow>("SELECT * FROM clients WHERE id = $1", [id]);
  return result.rows[0] ? mapClient(result.rows[0]) : null;
}

export async function getClientForStudio(studioId: string, clientId: string): Promise<Client | null> {
  const client = await getClient(clientId);
  if (!client || client.studioId !== studioId) return null;
  return client;
}

export async function deleteClient(studioId: string, clientId: string): Promise<boolean> {
  const result = await query("DELETE FROM clients WHERE id = $1 AND studio_id = $2", [clientId, studioId]);
  return (result.rowCount ?? 0) > 0;
}

export async function listUploads(studioId: string, clientId?: string): Promise<ClientUpload[]> {
  const result = clientId
    ? await query<UploadRow>(
        "SELECT * FROM uploads WHERE studio_id = $1 AND client_id = $2 ORDER BY created_at DESC",
        [studioId, clientId],
      )
    : await query<UploadRow>("SELECT * FROM uploads WHERE studio_id = $1 ORDER BY created_at DESC", [studioId]);
  return result.rows.map(mapUpload);
}

export async function getUpload(studioId: string, uploadId: string): Promise<ClientUpload | null> {
  const result = await query<UploadRow>("SELECT * FROM uploads WHERE id = $1 AND studio_id = $2", [uploadId, studioId]);
  return result.rows[0] ? mapUpload(result.rows[0]) : null;
}

export async function addUpload(upload: Omit<ClientUpload, "id" | "createdAt">): Promise<ClientUpload> {
  const result = await query<UploadRow>(
    `INSERT INTO uploads (id, client_id, studio_id, filename, kind, source, status, error, statements)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb)
     RETURNING *`,
    [
      createId("upl"),
      upload.clientId,
      upload.studioId,
      upload.filename,
      upload.kind,
      upload.source,
      upload.status,
      upload.error,
      JSON.stringify(upload.statements),
    ],
  );
  return mapUpload(result.rows[0]);
}

export async function updateUploadStatements(
  studioId: string,
  uploadId: string,
  statements: StatementResult[],
): Promise<ClientUpload | null> {
  const result = await query<UploadRow>(
    `UPDATE uploads
     SET statements = $3::jsonb
     WHERE id = $1 AND studio_id = $2
     RETURNING *`,
    [uploadId, studioId, JSON.stringify(statements)],
  );
  return result.rows[0] ? mapUpload(result.rows[0]) : null;
}

export async function listImputations(studioId: string): Promise<Imputation[]> {
  const result = await query<ImputationRow>(
    "SELECT * FROM imputations WHERE studio_id = $1 ORDER BY created_at DESC",
    [studioId],
  );
  return result.rows.map(mapImputation);
}

export async function saveImputation(
  studioId: string,
  pattern: string,
  account: string,
  clientId: string | null = null,
): Promise<Imputation> {
  const normalized = pattern.trim();
  const existing = await query<ImputationRow>(
    `SELECT * FROM imputations
     WHERE studio_id = $1
       AND lower(pattern) = lower($2)
       AND COALESCE(client_id, '') = COALESCE($3, '')`,
    [studioId, normalized, clientId],
  );
  if (existing.rows[0]) {
    const updated = await query<ImputationRow>(
      "UPDATE imputations SET account = $2 WHERE id = $1 RETURNING *",
      [existing.rows[0].id, account.trim()],
    );
    return mapImputation(updated.rows[0]);
  }

  const created = await query<ImputationRow>(
    `INSERT INTO imputations (id, studio_id, client_id, pattern, account)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [createId("imp"), studioId, clientId, normalized, account.trim()],
  );
  return mapImputation(created.rows[0]);
}

export async function deleteImputation(studioId: string, imputationId: string): Promise<boolean> {
  const result = await query("DELETE FROM imputations WHERE id = $1 AND studio_id = $2", [imputationId, studioId]);
  return (result.rowCount ?? 0) > 0;
}

export function logoPath(studioId: string, ext: LogoExt): string {
  return path.join(LOGO_DIR, `${studioId}.${ext}`);
}

function createId(prefix: string): string {
  return `${prefix}_${crypto.randomUUID().replace(/-/g, "").slice(0, 10)}`;
}

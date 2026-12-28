import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const connectionString = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;

if (!connectionString) {
  console.error("Falta DATABASE_URL_UNPOOLED o DATABASE_URL.");
  process.exit(1);
}

const client = new pg.Client({ connectionString });
await client.connect();

try {
  const schema = await readFile(path.join(root, "db", "schema.sql"), "utf8");
  await client.query(schema);

  const existing = await client.query("SELECT COUNT(*)::int AS count FROM studios");
  if (existing.rows[0].count > 0) {
    console.log("SCHEMA_OK already_seeded");
    process.exit(0);
  }

  const raw = JSON.parse(await readFile(path.join(root, "data", "store.json"), "utf8"));

  for (const studio of raw.studios ?? []) {
    await client.query(
      `INSERT INTO studios (id, email, name, picture, plan, cuit, logo_ext, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT (id) DO NOTHING`,
      [
        studio.id,
        studio.email,
        studio.name,
        studio.picture ?? null,
        studio.plan,
        studio.cuit ?? null,
        studio.logoExt ?? null,
        studio.createdAt,
      ],
    );
  }

  for (const item of raw.clients ?? []) {
    await client.query(
      `INSERT INTO clients (id, studio_id, name, cuit, email, created_at)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (id) DO NOTHING`,
      [item.id, item.studioId, item.name, item.cuit ?? null, item.email ?? null, item.createdAt],
    );
  }

  for (const upload of raw.uploads ?? []) {
    await client.query(
      `INSERT INTO uploads (id, client_id, studio_id, filename, kind, source, status, error, statements, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, $10)
       ON CONFLICT (id) DO NOTHING`,
      [
        upload.id,
        upload.clientId ?? null,
        upload.studioId,
        upload.filename,
        upload.kind,
        upload.source ?? "portal",
        upload.status,
        upload.error ?? null,
        JSON.stringify(upload.statements ?? []),
        upload.createdAt,
      ],
    );
  }

  for (const item of raw.imputations ?? []) {
    await client.query(
      `INSERT INTO imputations (id, studio_id, pattern, account, created_at)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (id) DO NOTHING`,
      [item.id, item.studioId, item.pattern, item.account, item.createdAt],
    );
  }

  for (const item of raw.usage ?? []) {
    await client.query(
      `INSERT INTO usage_months (studio_id, month, conversions, files)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (studio_id, month) DO UPDATE
       SET conversions = EXCLUDED.conversions, files = EXCLUDED.files`,
      [item.studioId, item.month, item.conversions, item.files],
    );
  }

  const counts = await client.query(`
    SELECT
      (SELECT COUNT(*) FROM studios) AS studios,
      (SELECT COUNT(*) FROM clients) AS clients,
      (SELECT COUNT(*) FROM uploads) AS uploads,
      (SELECT COUNT(*) FROM imputations) AS imputations,
      (SELECT COUNT(*) FROM usage_months) AS usage
  `);
  console.log("MIGRATE_OK", counts.rows[0]);
} finally {
  await client.end();
}

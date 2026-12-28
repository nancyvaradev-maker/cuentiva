import { Pool, type QueryResultRow } from "pg";

const globalForDb = globalThis as unknown as { cuadrePool?: Pool };

export function getPool() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("Falta DATABASE_URL para conectar Cuentiva a Neon.");
  }

  if (!globalForDb.cuadrePool) {
    globalForDb.cuadrePool = new Pool({
      connectionString,
      max: 5,
    });
  }

  return globalForDb.cuadrePool;
}

export async function query<T extends QueryResultRow>(text: string, params: unknown[] = []) {
  return getPool().query<T>(text, params);
}

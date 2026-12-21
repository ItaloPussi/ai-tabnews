import { Pool } from "pg";
import { getDatabaseConfig } from "./database-config";

function createPool() {
  const pool = new Pool({
    ...getDatabaseConfig(),
    max: 10,
    connectionTimeoutMillis: 3000,
    query_timeout: 3000,
    allowExitOnIdle: true,
  });
  pool.on("error", (error) => {
    console.error("Idle PostgreSQL connection failed", error);
  });
  return pool;
}

// Reuse the pool across Next.js development reloads.
const globalForDb = globalThis as typeof globalThis & { postgresPool?: Pool };
export const pool = globalForDb.postgresPool ?? createPool();
if (process.env.NODE_ENV === "development") {
  globalForDb.postgresPool = pool;
}

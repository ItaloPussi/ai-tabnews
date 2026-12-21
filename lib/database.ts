import { Pool } from "pg";

function createPool() {
  const pool = new Pool({
    host: process.env.POSTGRES_HOST,
    port: Number(process.env.POSTGRES_PORT),
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    database: process.env.POSTGRES_DB,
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

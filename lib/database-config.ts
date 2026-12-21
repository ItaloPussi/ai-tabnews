import { readFileSync } from "node:fs";
import type { ClientConfig } from "pg";

export function getDatabaseConfig(): ClientConfig {
  const connectionString = process.env.DATABASE_URL?.trim();
  if (connectionString) {
    // pg honors explicit SSL options in the URL over this default.
    return { connectionString, ssl: true, enableChannelBinding: true };
  }

  const rootCert = process.env.POSTGRES_SSLROOTCERT;
  return {
    host: process.env.POSTGRES_HOST,
    port: Number(process.env.POSTGRES_PORT),
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    database: process.env.POSTGRES_DB,
    ssl: rootCert ? { ca: readFileSync(rootCert, "utf8") } : true,
    enableChannelBinding: true,
  };
}

import { once } from "node:events";
import { existsSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import next from "next";
import { parse } from "node-html-parser";
import { Client } from "pg";
import { beforeAll, expect, test } from "vitest";
import { getDatabaseConfig } from "../lib/database-config";

let baseUrl: string;

beforeAll(async () => {
  if (existsSync(".env.development")) {
    process.loadEnvFile(".env.development");
  }

  const app = next({ dev: false });
  await app.prepare();

  const server = createServer(app.getRequestHandler());
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const { port } = server.address() as AddressInfo;
  baseUrl = `http://127.0.0.1:${port}`;

  return async () => {
    await server[Symbol.asyncDispose]();
    await app.close();
  };
});

test("GET / returns 200 and shows the rebuilding message", async () => {
  const response = await fetch(`${baseUrl}/`, { redirect: "manual" });
  expect(response.status).toBe(200);

  const page = parse(await response.text(), {
    blockTextElements: { script: false, style: false },
  });
  expect(page.querySelector("body")?.structuredText).toContain(
    "We’re rebuilding\nTabNews.",
  );
});

test("GET /xyz returns 404", async () => {
  const response = await fetch(`${baseUrl}/xyz`, { redirect: "manual" });
  expect(response.status).toBe(404);
});

test("GET /api/v1/status reports live PostgreSQL and pool metrics", async () => {
  const client = new Client(getDatabaseConfig());
  await client.connect();
  try {
    const tls = await client.query(
      "SELECT ssl FROM pg_stat_ssl WHERE pid = pg_backend_pid()",
    );
    expect(tls.rows[0].ssl).toBe(true);
    const version = await client.query("SHOW server_version");
    const limit = await client.query("SHOW max_connections");
    const startedAt = Date.now();
    const response = await fetch(`${baseUrl}/api/v1/status`, {
      redirect: "manual",
    });
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("application/json");

    const { timestamp, database, pool } = await response.json();
    expect(Date.parse(timestamp)).toBeGreaterThanOrEqual(startedAt);
    expect(Date.parse(timestamp)).toBeLessThanOrEqual(Date.now());
    expect(database.version).toBe(version.rows[0].server_version.split(" ")[0]);
    expect(database.max_connections).toBe(
      Number(limit.rows[0].max_connections),
    );
    expect(pool.max_connections).toBe(10);
    expect(pool.current_connections).toBeGreaterThanOrEqual(1);
    expect(pool.current_connections).toBeLessThanOrEqual(pool.max_connections);
    // The test client is connected to PostgreSQL outside the app's pool.
    expect(database.current_connections).toBeGreaterThan(
      pool.current_connections,
    );
  } finally {
    await client.end();
  }
});

import { once } from "node:events";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import next from "next";
import { parse } from "node-html-parser";
import { beforeAll, expect, test } from "vitest";

let baseUrl: string;

beforeAll(async () => {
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

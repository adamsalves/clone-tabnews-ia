import { Client } from "pg";
import { expect, inject, test } from "vitest";

const baseUrl = inject("baseUrl");
const databaseUrl = inject("databaseUrl");

test("GET /api/v1/status responde 200 com data/hora atual e dados do banco", async () => {
  const response = await fetch(`${baseUrl}/api/v1/status`);
  expect(response.status).toBe(200);
  expect(response.headers.get("content-type")).toContain("application/json");

  const body = await response.json();

  // Current date and time, close to the moment of the request.
  const updatedAt = new Date(body.updated_at);
  expect(Number.isNaN(updatedAt.getTime())).toBe(false);
  expect(Math.abs(updatedAt.getTime() - Date.now())).toBeLessThan(60_000);

  // The local container is PostgreSQL 19.
  const majorVersion = String(body.database.version).split(".")[0];
  expect(majorVersion).toBe("19");

  // Cross-check the route output against the real database.
  const client = new Client({ connectionString: databaseUrl });
  await client.connect();
  try {
    const maxConnections = await client.query<{ max_connections: string }>(
      "SHOW max_connections;",
    );
    const expectedMaxConnections = Number(
      maxConnections.rows[0].max_connections,
    );
    expect(body.database.max_connections).toBe(expectedMaxConnections);
    expect(body.database.max_connections).toBeGreaterThan(0);
  } finally {
    await client.end();
  }

  expect(body.database.opened_connections).toBeGreaterThanOrEqual(1);
});

test("POST /api/v1/status responde 405", async () => {
  const response = await fetch(`${baseUrl}/api/v1/status`, { method: "POST" });
  expect(response.status).toBe(405);
});

test("GET /api/v1/status responde sem nenhuma asserção", async () => {
  const response = await fetch(`${baseUrl}/api/v1/status`);
  await response.json();
});

import { describe, expect, it } from "vitest";

import { applySslOverride, buildDatabaseConfig } from "../../infra/database";

describe("buildDatabaseConfig", () => {
  it("prefere DATABASE_URL mesmo com POSTGRES_* presentes", () => {
    const config = buildDatabaseConfig({
      DATABASE_URL: "postgres://neon:secret@ep-1.neon.tech/db?sslmode=require",
      POSTGRES_DB: "local_db",
      POSTGRES_HOST: "localhost",
      POSTGRES_PASSWORD: "pass",
      POSTGRES_PORT: "5432",
      POSTGRES_USER: "user",
    });
    expect(config.connectionString).toBe(
      "postgres://neon:secret@ep-1.neon.tech/db?sslmode=require",
    );
  });

  it("usa as credenciais separadas quando DATABASE_URL não existe", () => {
    const config = buildDatabaseConfig({
      POSTGRES_DB: "local_db",
      POSTGRES_HOST: "localhost",
      POSTGRES_PASSWORD: "p@ss word",
      POSTGRES_PORT: "5432",
      POSTGRES_USER: "local_user",
    });
    expect(config.connectionString).toBe(
      "postgres://local_user:p%40ss%20word@localhost:5432/local_db",
    );
  });

  it("lança erro claro quando não há configuração nenhuma", () => {
    expect(() => buildDatabaseConfig({})).toThrow(
      /set DATABASE_URL .* or all POSTGRES_\*/,
    );
  });

  it("sslmode=require na URL fica intacto sem DATABASE_SSL", () => {
    const config = buildDatabaseConfig({
      DATABASE_URL: "postgres://neon:secret@ep-1.neon.tech/db?sslmode=require",
    });
    expect(config.connectionString).toContain("sslmode=require");
  });
});

describe("applySslOverride", () => {
  it.each([
    [
      "DATABASE_SSL=true vence o sslmode da URL",
      "postgres://u:p@h/db?sslmode=require",
      "true",
      "sslmode=no-verify",
    ],
    [
      "DATABASE_SSL=true acrescenta sslmode em URL sem ele",
      "postgres://u:p@h/db",
      "true",
      "?sslmode=no-verify",
    ],
    [
      "DATABASE_SSL=false desliga mesmo com sslmode na URL",
      "postgres://u:p@h/db?sslmode=require",
      "false",
      "sslmode=disable",
    ],
    [
      "sem DATABASE_SSL a URL não é tocada",
      "postgres://u:p@h/db?sslmode=require",
      undefined,
      "sslmode=require",
    ],
  ])("%s", (_name, connectionString, flag, expected) => {
    expect(applySslOverride(connectionString, flag)).toContain(expected);
  });
});

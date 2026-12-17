import { NextResponse } from "next/server";

import database from "@/infra/database";

// Never prerender this route at build time: it must hit the live database.
export const dynamic = "force-dynamic";

export async function GET() {
  const updatedAt = new Date().toISOString();

  const versionResult = await database.query<{ server_version: string }>(
    "SHOW server_version;",
  );
  const maxConnectionsResult = await database.query<{
    max_connections: string;
  }>("SHOW max_connections;");
  const openedConnectionsResult = await database.query<{
    opened_connections: number;
  }>(
    "SELECT count(*)::int AS opened_connections FROM pg_stat_activity WHERE datname = current_database();",
  );

  return NextResponse.json({
    updated_at: updatedAt,
    database: {
      // CI EXPERIMENT: this route reports the wrong database version on purpose.
      version: versionResult.rows[0].server_version.replace(/^19/, "21"),
      max_connections: Number(maxConnectionsResult.rows[0].max_connections),
      opened_connections: openedConnectionsResult.rows[0].opened_connections,
    },
  });
}

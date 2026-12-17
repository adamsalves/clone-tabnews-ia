import {
  Pool,
  type PoolConfig,
  type QueryResult,
  type QueryResultRow,
} from "pg";

// DATABASE_URL wins when present (Vercel preview / managed database such as
// Neon); the POSTGRES_* variables are the local fallback.
export function buildDatabaseConfig(
  env: NodeJS.ProcessEnv = process.env,
): PoolConfig {
  const raw = env.DATABASE_URL ?? buildUrlFromSeparateCredentials(env);
  return {
    connectionString: applySslOverride(raw, env.DATABASE_SSL),
    max: 10,
  };
}

function buildUrlFromSeparateCredentials(env: NodeJS.ProcessEnv): string {
  const {
    POSTGRES_DB,
    POSTGRES_HOST,
    POSTGRES_PASSWORD,
    POSTGRES_PORT,
    POSTGRES_USER,
  } = env;
  if (
    !POSTGRES_DB ||
    !POSTGRES_HOST ||
    !POSTGRES_PASSWORD ||
    !POSTGRES_PORT ||
    !POSTGRES_USER
  ) {
    throw new Error(
      "Database is not configured: set DATABASE_URL (preferred, e.g. a Neon URL on Vercel) or all POSTGRES_* variables.",
    );
  }
  return `postgres://${encodeURIComponent(POSTGRES_USER)}:${encodeURIComponent(POSTGRES_PASSWORD)}@${POSTGRES_HOST}:${POSTGRES_PORT}/${POSTGRES_DB}`;
}

// pg-connection-string parses sslmode from the connection string natively
// (sslmode=require enables strict TLS) and gives it precedence over the ssl
// object, so the DATABASE_SSL flag must rewrite the URL itself:
// true -> sslmode=no-verify (TLS on, certificate chain not verified — the
// pragmatic choice for managed databases), false -> sslmode=disable.
// For full verification, put sslmode=verify-full in the URL instead.
export function applySslOverride(
  connectionString: string,
  flag: string | undefined,
): string {
  if (flag !== "true" && flag !== "false") {
    return connectionString;
  }
  const sslmode = flag === "true" ? "no-verify" : "disable";
  try {
    const url = new URL(connectionString);
    url.searchParams.set("sslmode", sslmode);
    return url.toString();
  } catch {
    // WHATWG URL can reject strings that pg still accepts: append instead.
    const joiner = connectionString.includes("?") ? "&" : "?";
    return `${connectionString}${joiner}sslmode=${sslmode}`;
  }
}

// Lazy: `next build` does not load .env.development and never queries, so a
// missing configuration must fail at the first query, not at module import.
let pool: Pool | undefined;

const database = {
  query<R extends QueryResultRow>(
    text: string,
    params?: unknown[],
  ): Promise<QueryResult<R>> {
    pool ??= new Pool(buildDatabaseConfig());
    return pool.query<R>(text, params);
  },
};

export default database;

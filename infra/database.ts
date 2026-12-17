import { Pool, type QueryResult, type QueryResultRow } from "pg";

// One pool per process: route handlers share its connections across requests.
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 10,
});

const database = {
  query<R extends QueryResultRow>(
    text: string,
    params?: unknown[],
  ): Promise<QueryResult<R>> {
    return pool.query<R>(text, params);
  },
};

export default database;

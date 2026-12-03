import 'dotenv/config';
import postgres from 'postgres';

let sharedSql: postgres.Sql | null = null;

function getTestSql(): postgres.Sql | null {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) return null;
  if (!sharedSql) {
    sharedSql = postgres(connectionString, { max: 1, idle_timeout: 5 });
  }
  return sharedSql;
}

/**
 * Clears persisted rate-limit hits between E2E test cases so running the full
 * cross-browser matrix from loopback 127.0.0.1 does not exhaust the 25/15m IP cap.
 */
export async function resetTestRateLimits(): Promise<void> {
  const sql = getTestSql();
  if (!sql) return;
  try {
    await sql`DELETE FROM rate_limit_hits`;
  } catch {
    // Ignore if database has not been migrated yet
  }
}

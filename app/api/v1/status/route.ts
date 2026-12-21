import { pool } from "../../../../lib/database";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { rows } = await pool.query(`
      SELECT
        split_part(current_setting('server_version'), ' ', 1) AS version,
        current_setting('max_connections')::int AS max_connections,
        count(*)::int AS current_connections
      FROM pg_stat_activity
      WHERE datname = current_database() AND backend_type = 'client backend'
    `);

    return Response.json({
      timestamp: new Date().toISOString(),
      database: rows[0],
      pool: {
        max_connections: pool.options.max,
        current_connections: pool.totalCount,
      },
    });
  } catch (error) {
    console.error("PostgreSQL status check failed", error);
    return Response.json({ error: "Database unavailable" }, { status: 503 });
  }
}

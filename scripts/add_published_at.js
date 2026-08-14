/* eslint-disable @typescript-eslint/no-require-imports -- standalone Node maintenance script */
const { Pool } = require('pg');

async function main() {
  const conn = process.env.DATABASE_URL;
  if (!conn) {
    console.error('Missing DATABASE_URL environment variable. Set it and retry.');
    process.exit(2);
  }

  const pool = new Pool({ connectionString: conn });

  const sql = `ALTER TABLE news ADD COLUMN IF NOT EXISTS published_at TIMESTAMPTZ NOT NULL DEFAULT NOW();`;

  try {
    const client = await pool.connect();
    try {
      await client.query(sql);
      console.log('ALTER TABLE executed successfully.');
    } finally {
      client.release();
    }
    await pool.end();
    process.exit(0);
  } catch (err) {
    console.error('Error executing ALTER TABLE:', err.message || err);
    await pool.end().catch(() => {});
    process.exit(1);
  }
}

main();

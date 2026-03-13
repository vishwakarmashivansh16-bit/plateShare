import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool } from './pool';

export async function runSchema() {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const schemaPath = path.join(here, 'schema.sql');
  const sql = await readFile(schemaPath, 'utf8');
  // naive split: safe here because schema is simple; for real migrations use a tool.
  const statements = sql
    .split(/;\s*\n/)
    .map((s) => s.trim())
    .filter((s) => s && !s.startsWith('--'));

  const conn = await pool.getConnection();
  try {
    for (const stmt of statements) {
      await conn.query(stmt);
    }
  } finally {
    conn.release();
  }
}


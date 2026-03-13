import { readFile } from 'node:fs/promises';
import path from 'node:path';

const p = path.join(process.cwd(), 'src', 'db', 'schema.sql');
const sql = await readFile(p, 'utf8');
console.log(sql);


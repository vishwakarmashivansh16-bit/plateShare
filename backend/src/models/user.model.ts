import { pool } from '@/db/pool';
import type { PublicUser, UserRole } from '@/types/domain';

type UserRow = {
  id: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  name: string;
  createdAt: Date;
  updatedAt: Date;
};

export async function createUser(input: {
  id: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  name: string;
}) {
  await pool.execute(
    `INSERT INTO Users (id, email, passwordHash, role, name) VALUES (:id, :email, :passwordHash, :role, :name)`,
    input,
  );
  return await getUserById(input.id);
}

export async function getUserByEmail(email: string): Promise<UserRow | null> {
  const [rows] = await pool.execute(
    `SELECT id, email, passwordHash, role, name, createdAt, updatedAt
     FROM Users WHERE email = :email LIMIT 1`,
    { email },
  );
  const r = (rows as any[])[0];
  return r ? (mapUserRow(r) as UserRow) : null;
}

export async function getUserById(id: string): Promise<UserRow | null> {
  const [rows] = await pool.execute(
    `SELECT id, email, passwordHash, role, name, createdAt, updatedAt
     FROM Users WHERE id = :id LIMIT 1`,
    { id },
  );
  const r = (rows as any[])[0];
  return r ? (mapUserRow(r) as UserRow) : null;
}

export function toPublicUser(row: UserRow): PublicUser {
  return {
    id: row.id,
    email: row.email,
    role: row.role,
    name: row.name,
    createdAt: row.createdAt.toISOString(),
  };
}

function mapUserRow(r: any): UserRow {
  return {
    id: String(r.id),
    email: String(r.email),
    passwordHash: String(r.passwordHash),
    role: r.role as UserRole,
    name: String(r.name),
    createdAt: new Date(r.createdAt),
    updatedAt: new Date(r.updatedAt),
  };
}


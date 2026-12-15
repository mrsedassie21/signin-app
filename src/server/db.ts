import { Database } from 'bun:sqlite'
import { mkdirSync } from 'node:fs'
import { required } from './row'

type UserRow = {
  id: number
  name: string
  email: string
  password_hash: string
  created_at: string
}

export type User = {
  id: number
  name: string
  email: string
  createdAt: string
}

const globalForDb = globalThis as unknown as { appDb?: Database }

function openDatabase() {
  mkdirSync('data', { recursive: true })

  const db = new Database('data/app.db', { create: true, strict: true })

  db.run('PRAGMA journal_mode = WAL')
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `)

  return db
}

export const db = (globalForDb.appDb ??= openDatabase())

export function findUserByEmail(email: string) {
  return db
    .query<UserRow, [string]>('SELECT * FROM users WHERE email = ?')
    .get(email)
}

export function findUserById(id: number) {
  return db
    .query<UserRow, [number]>('SELECT * FROM users WHERE id = ?')
    .get(id)
}

export function createUser(name: string, email: string, passwordHash: string) {
  return required(db
    .query<UserRow, [string, string, string]>(
      'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?) RETURNING *',
    )
    .get(name, email, passwordHash))
}

export function toPublicUser(row: UserRow): User {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    createdAt: row.created_at,
  }
}

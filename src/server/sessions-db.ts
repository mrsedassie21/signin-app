import { db } from "./db";

db.run(`
  CREATE TABLE IF NOT EXISTS sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    token TEXT NOT NULL UNIQUE,
    user_id INTEGER NOT NULL,
    user_agent TEXT,
    ip_address TEXT,
    created_at INTEGER NOT NULL,
    last_activity INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id, last_activity);
`);

export type SessionRow = {
	id: number;
	token: string;
	user_id: number;
	user_agent: string | null;
	ip_address: string | null;
	created_at: number;
	last_activity: number;
};

const now = () => Math.floor(Date.now() / 1000);

export function createSession(userId: number, userAgent: string | null, ipAddress: string | null) {
	const token = crypto.randomUUID();
	const at = now();

	db.query(
		"INSERT INTO sessions (token, user_id, user_agent, ip_address, created_at, last_activity) VALUES (?, ?, ?, ?, ?, ?)",
	).run(token, userId, userAgent, ipAddress, at, at);

	return token;
}

export function findSessionByToken(token: string) {
	return db.query<SessionRow, [string]>("SELECT * FROM sessions WHERE token = ?").get(token);
}

export function touchSession(id: number) {
	db.query("UPDATE sessions SET last_activity = ? WHERE id = ?").run(now(), id);
}

export function listSessions(userId: number) {
	return db
		.query<SessionRow, [number]>(
			"SELECT * FROM sessions WHERE user_id = ? ORDER BY last_activity DESC, id DESC",
		)
		.all(userId);
}

export function deleteSessionByToken(token: string) {
	db.query("DELETE FROM sessions WHERE token = ?").run(token);
}

export function deleteOwnedSession(userId: number, id: number) {
	const result = db.query("DELETE FROM sessions WHERE id = ? AND user_id = ?").run(id, userId);

	return result.changes > 0;
}

export function deleteOtherSessions(userId: number, keepId: number) {
	const result = db.query("DELETE FROM sessions WHERE user_id = ? AND id != ?").run(userId, keepId);

	return result.changes;
}

export function pruneSessions(maxAgeSeconds: number) {
	db.query("DELETE FROM sessions WHERE created_at < ?").run(now() - maxAgeSeconds);
}

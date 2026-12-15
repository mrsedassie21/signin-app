import { findUserById, toPublicUser } from './db'
import { getAppSession, SESSION_TTL_SECONDS } from './session'
import { findSessionByToken, touchSession } from './sessions-db'

const TOUCH_EVERY_SECONDS = 60

export async function currentUser() {
  const session = await getAppSession()

  if (!session.userId) {
    return { session, user: null, sessionId: null }
  }

  const row = findUserById(session.userId)
  const active = session.sessionToken
    ? findSessionByToken(session.sessionToken)
    : null
  const now = Math.floor(Date.now() / 1000)

  if (
    !row ||
    !active ||
    active.user_id !== row.id ||
    active.created_at < now - SESSION_TTL_SECONDS
  ) {
    session.destroy()
    return { session, user: null, sessionId: null }
  }

  if (active.last_activity < now - TOUCH_EVERY_SECONDS) {
    touchSession(active.id)
  }

  return { session, user: toPublicUser(row), sessionId: active.id }
}

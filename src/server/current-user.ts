import { findUserById, toPublicUser } from './db'
import { getAppSession } from './session'

export async function currentUser() {
  const session = await getAppSession()

  if (!session.userId) {
    return { session, user: null }
  }

  const row = findUserById(session.userId)

  if (!row) {
    session.destroy()
    return { session, user: null }
  }

  return { session, user: toPublicUser(row) }
}

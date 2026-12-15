import { createMiddleware } from '@tanstack/react-start'

import { currentUser } from './current-user'

export const authMiddleware = createMiddleware({ type: 'function' }).server(
  async ({ next }) => {
    const { session, user } = await currentUser()

    if (!user) {
      throw new Error('Unauthorized')
    }

    return next({ context: { user, signedInAt: session.signedInAt ?? null } })
  },
)

import { getIronSession } from 'iron-session'
import { getCookie, setCookie } from '@tanstack/react-start/server'

import { env } from '#/env'

export type SessionData = {
  userId?: number
  sessionToken?: string
  signedInAt?: string
}

export const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60

export function getAppSession() {
  return getIronSession<SessionData>(
    {
      read: getCookie,
      write: (name, value, options) =>
        setCookie(name, value, options as Parameters<typeof setCookie>[2]),
    },
    {
      cookieName: 'signin_app_session',
      password: env.SESSION_SECRET,
      ttl: SESSION_TTL_SECONDS,
      cookieOptions: {
        secure: env.NODE_ENV === 'production',
        sameSite: 'lax',
        httpOnly: true,
        path: '/',
      },
    },
  )
}

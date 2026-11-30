import { getIronSession } from 'iron-session'
import { getCookie, setCookie } from '@tanstack/react-start/server'

export type SessionData = {
  userId?: number
  signedInAt?: string
}

export const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60

export function getAppSession() {
  const password = process.env.SESSION_SECRET

  if (!password || password.length < 32) {
    throw new Error('SESSION_SECRET must be set and at least 32 characters long.')
  }

  return getIronSession<SessionData>(
    { read: getCookie, write: setCookie },
    {
      cookieName: 'signin_app_session',
      password,
      ttl: SESSION_TTL_SECONDS,
      cookieOptions: {
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        httpOnly: true,
        path: '/',
      },
    },
  )
}

import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import {
  createUser,
  findUserByEmail,
  findUserById,
  toPublicUser,
} from './db'
import { getAppSession, SESSION_TTL_SECONDS } from './session'

const signInSchema = z.object({
  email: z.email('Enter a valid email address.').trim().toLowerCase(),
  password: z.string().min(1, 'Enter your password.'),
})

const signUpSchema = z.object({
  name: z.string().trim().min(1, 'Enter your name.').max(80),
  email: z.email('Enter a valid email address.').trim().toLowerCase(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters.')
    .max(128, 'Password must be at most 128 characters.'),
})

function validateWith<T>(schema: z.ZodType<T>) {
  return (data: unknown) => {
    const result = schema.safeParse(data)

    if (!result.success) {
      throw new Error(result.error.issues[0]?.message ?? 'Invalid input.')
    }

    return result.data
  }
}

let dummyHash: Promise<string> | undefined

async function currentUser() {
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

async function startSession(userId: number) {
  const session = await getAppSession()
  session.userId = userId
  session.signedInAt = new Date().toISOString()
  await session.save()
}

export const getCurrentUserFn = createServerFn({ method: 'GET' }).handler(
  async () => (await currentUser()).user,
)

export const getSessionDetailsFn = createServerFn({ method: 'GET' }).handler(
  async () => {
    const { session, user } = await currentUser()

    if (!user) {
      throw new Error('Unauthorized')
    }

    return {
      user,
      signedInAt: session.signedInAt ?? null,
      ttlSeconds: SESSION_TTL_SECONDS,
    }
  },
)

export const signInFn = createServerFn({ method: 'POST' })
  .validator(validateWith(signInSchema))
  .handler(async ({ data }) => {
    const row = findUserByEmail(data.email)

    if (!row) {
      // Spend the same hashing time as a real check so response timing
      // doesn't reveal which emails have accounts.
      dummyHash ??= Bun.password.hash('not-a-real-password')
      await Bun.password.verify(data.password, await dummyHash)
      throw new Error('Invalid email or password.')
    }

    if (!(await Bun.password.verify(data.password, row.password_hash))) {
      throw new Error('Invalid email or password.')
    }

    await startSession(row.id)

    return toPublicUser(row)
  })

export const signUpFn = createServerFn({ method: 'POST' })
  .validator(validateWith(signUpSchema))
  .handler(async ({ data }) => {
    if (findUserByEmail(data.email)) {
      throw new Error('An account with this email already exists.')
    }

    const row = createUser(
      data.name,
      data.email,
      await Bun.password.hash(data.password),
    )

    await startSession(row.id)

    return toPublicUser(row)
  })

export const signOutFn = createServerFn({ method: 'POST' }).handler(
  async () => {
    const session = await getAppSession()
    session.destroy()
  },
)

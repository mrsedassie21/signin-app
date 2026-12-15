import { Link, createFileRoute, redirect, useRouter } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import { Loader2 } from 'lucide-react'
import { useState } from 'react'
import type { SubmitEvent } from 'react'
import { z } from 'zod'

import { AuthShell } from '#/components/auth-shell'
import { FormError } from '#/components/form-error'
import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import { Label } from '#/components/ui/label'
import { safeRedirect } from '#/lib/redirect'
import { signInFn } from '#/server/auth'

export const Route = createFileRoute('/sign-in')({
  validateSearch: z.object({ redirect: z.string().optional() }),
  beforeLoad: ({ context, search }) => {
    if (context.user) {
      throw redirect({ href: safeRedirect(search.redirect) })
    }
  },
  head: () => ({ meta: [{ title: 'Sign in' }] }),
  component: SignInPage,
})

function SignInPage() {
  const search = Route.useSearch()
  const router = useRouter()
  const signIn = useServerFn(signInFn)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)

    setPending(true)
    setError(null)

    try {
      await signIn({
        data: {
          email: String(form.get('email')),
          password: String(form.get('password')),
        },
      })
      await router.invalidate()
      await router.navigate({ href: safeRedirect(search.redirect) })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
      setPending(false)
    }
  }

  return (
    <AuthShell
      title="Welcome back"
      description="Sign in to your account with your email and password."
      footer={
        <p>
          Don’t have an account?{' '}
          <Link
            to="/sign-up"
            search={search}
            className="font-medium text-foreground underline underline-offset-4"
          >
            Sign up
          </Link>
        </p>
      }
    >
      <form onSubmit={(event) => void handleSubmit(event)} className="grid gap-4">
        <FormError message={error} />
        <div className="grid gap-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            required
            autoFocus
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
        </div>
        <Button type="submit" className="w-full" disabled={pending}>
          {pending && <Loader2 className="animate-spin" />}
          Sign in
        </Button>
      </form>
    </AuthShell>
  )
}

import { createFileRoute } from '@tanstack/react-router'
import { CalendarDays, Clock, Cookie, ShieldCheck } from 'lucide-react'
import type { ReactNode } from 'react'

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'
import { getSessionDetailsFn } from '#/server/auth'

export const Route = createFileRoute('/_authed/dashboard')({
  loader: () => getSessionDetailsFn(),
  head: () => ({ meta: [{ title: 'Dashboard' }] }),
  component: DashboardPage,
})

const dateTime = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
})

function DashboardPage() {
  const { user, signedInAt, ttlSeconds } = Route.useLoaderData()

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">
          Hi, {user.name.split(' ')[0]} 👋
        </h1>
        <p className="mt-1 text-muted-foreground">
          You’re signed in. This page is only reachable with a valid session cookie.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={<ShieldCheck />} label="Account" value={user.email} />
        <Stat
          icon={<CalendarDays />}
          label="Member since"
          value={dateTime.format(new Date(`${user.createdAt}Z`))}
        />
        <Stat
          icon={<Clock />}
          label="Signed in"
          value={signedInAt ? dateTime.format(new Date(signedInAt)) : '—'}
        />
        <Stat
          icon={<Cookie />}
          label="Session lifetime"
          value={`${Math.round(ttlSeconds / 86400)} days`}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>How this session works</CardTitle>
          <CardDescription>
            The pieces that keep you signed in.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ol className="list-decimal space-y-2 pl-5 text-sm text-muted-foreground">
            <li>
              Signing in runs a server function that checks your password with{' '}
              <code className="text-foreground">Bun.password</code> (argon2id).
            </li>
            <li>
              Your user ID is sealed into an encrypted, <code className="text-foreground">HttpOnly</code>,{' '}
              <code className="text-foreground">SameSite=Lax</code> cookie by iron-session.
            </li>
            <li>
              The root route loads the current user in <code className="text-foreground">beforeLoad</code>,
              and the <code className="text-foreground">_authed</code> layout redirects to sign-in when there is none.
            </li>
            <li>
              This page’s data comes from a server function that checks the session on its own,
              so the data stays protected even if the route guard were bypassed.
            </li>
          </ol>
        </CardContent>
      </Card>
    </div>
  )
}

function Stat({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <Card className="gap-2 py-5">
      <CardHeader className="flex flex-row items-center justify-between px-5 [&_svg]:size-4 [&_svg]:text-muted-foreground">
        <CardDescription>{label}</CardDescription>
        {icon}
      </CardHeader>
      <CardContent className="truncate px-5 font-medium" title={value}>
        {value}
      </CardContent>
    </Card>
  )
}

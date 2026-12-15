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
          Hi, {user.name.split(' ')[0]} 
        </h1>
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

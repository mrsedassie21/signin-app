import { Link } from '@tanstack/react-router'
import { LockKeyhole } from 'lucide-react'
import type { ReactNode } from 'react'

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'

export function AuthShell({
  title,
  description,
  children,
  footer,
}: {
  title: string
  description: string
  children: ReactNode
  footer: ReactNode
}) {
  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <section className="relative hidden overflow-hidden bg-zinc-950 p-10 text-zinc-50 lg:flex lg:flex-col">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(255,255,255,0.12),transparent_60%)]"
        />
        <Link to="/" className="relative flex items-center gap-2 text-lg font-semibold">
          <span className="flex size-8 items-center justify-center rounded-md bg-zinc-50 text-zinc-950">
            <LockKeyhole className="size-4" />
          </span>
          Acme Inc
        </Link>
        <blockquote className="relative mt-auto space-y-3">
          <p className="text-2xl leading-snug font-medium">
            “Sessions live in an encrypted, HTTP-only cookie, so the browser
            never sees anything it could tamper with.”
          </p>
          <footer className="text-sm text-zinc-400">
            TanStack Start · Bun · iron-session
          </footer>
        </blockquote>
      </section>

      <section className="flex items-center justify-center bg-muted/40 p-6 sm:p-10">
        <Card className="w-full max-w-sm shadow-sm">
          <CardHeader>
            <CardTitle className="text-2xl">{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </CardHeader>
          <CardContent>{children}</CardContent>
          <CardFooter className="justify-center text-sm text-muted-foreground">
            {footer}
          </CardFooter>
        </Card>
      </section>
    </main>
  )
}

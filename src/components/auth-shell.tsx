import { Link } from "@tanstack/react-router";
import { LockKeyhole } from "lucide-react";
import type { ReactNode } from "react";

import { ThemeToggle } from "#/components/theme-toggle";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";

export function AuthShell({
	title,
	description,
	children,
	footer,
}: {
	title: string;
	description: string;
	children: ReactNode;
	footer: ReactNode;
}) {
	return (
		<main className="grid min-h-screen lg:grid-cols-2">
			<section className="relative hidden overflow-hidden bg-auth-panel p-10 text-auth-panel-foreground lg:flex lg:flex-col">
				<div aria-hidden className="pointer-events-none absolute inset-0 auth-panel-glow" />
				<Link to="/" className="relative flex items-center gap-2 text-lg font-semibold">
					<span className="flex size-8 items-center justify-center rounded-md bg-auth-panel-foreground text-auth-panel">
						<LockKeyhole className="size-4" />
					</span>
					Acme Inc
				</Link>
				<blockquote className="relative mt-auto space-y-3">
					<p className="text-2xl leading-snug font-medium">
						“Sessions live in an encrypted, HTTP-only cookie, so the browser never sees anything it
						could tamper with.”
					</p>
					<footer className="text-sm text-auth-panel-muted">
						TanStack Start · Bun · iron-session
					</footer>
				</blockquote>
			</section>

			<section className="relative flex items-center justify-center bg-muted/40 p-6 sm:p-10">
				<ThemeToggle className="absolute top-4 right-4" />
				<Card className="w-full max-w-sm">
					<CardHeader>
						<CardTitle>
							<h1 className="text-2xl">{title}</h1>
						</CardTitle>
						<CardDescription>{description}</CardDescription>
					</CardHeader>
					<CardContent>{children}</CardContent>
					<CardFooter className="justify-center">
						<div className="text-sm text-muted-foreground">{footer}</div>
					</CardFooter>
				</Card>
			</section>
		</main>
	);
}

import { Avatar, AvatarFallback } from "#/components/ui/avatar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "#/components/ui/card";
import { formatDate, initials } from "#/features/customers/lib/format";
import type { User } from "#/server/db";

export function AccountCard({ user }: { user: User }) {
	const facts = [
		{ label: "Name", value: user.name },
		{ label: "Email", value: user.email },
		{ label: "Joined", value: formatDate(user.createdAt) },
	];

	return (
		<section id="account" className="scroll-mt-32">
			<Card>
				<CardHeader>
					<CardTitle>Account</CardTitle>
					<CardDescription>Who you are signed in as.</CardDescription>
				</CardHeader>
				<CardContent>
					<div className="grid gap-6">
						<div className="flex items-center gap-4">
							<Avatar size="lg">
								<AvatarFallback>{initials(user.name)}</AvatarFallback>
							</Avatar>
							<div className="grid gap-1">
								<span className="text-base font-semibold">{user.name}</span>
								<span className="text-sm text-muted-foreground">{user.email}</span>
							</div>
						</div>
						<dl className="grid gap-4 sm:grid-cols-3">
							{facts.map((fact) => (
								<div key={fact.label} className="grid gap-1">
									<dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
										{fact.label}
									</dt>
									<dd className="text-sm font-medium wrap-anywhere">{fact.value}</dd>
								</div>
							))}
						</dl>
					</div>
				</CardContent>
			</Card>
		</section>
	);
}

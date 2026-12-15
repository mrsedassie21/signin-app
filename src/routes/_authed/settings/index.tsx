import { Link, createFileRoute } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";

import { Button } from "#/components/ui/button";
import { AccountCard } from "#/features/settings/components/account-card";
import { AppearanceCard } from "#/features/settings/components/appearance-card";
import { SessionsCard } from "#/features/settings/components/sessions-card";
import { SettingsNav } from "#/features/settings/components/settings-nav";

export const Route = createFileRoute("/_authed/settings/")({
	head: () => ({ meta: [{ title: "Settings" }] }),
	component: SettingsPage,
});

function SettingsPage() {
	const { user } = Route.useRouteContext();

	return (
		<div className="grid gap-6">
			<div className="flex flex-wrap items-end justify-between gap-4">
				<div>
					<h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
					<p className="text-sm text-muted-foreground">
						Your account, appearance and where you are signed in.
					</p>
				</div>
				<Button variant="outline" render={<Link to="/dashboard" />} nativeButton={false}>
					<ChevronLeft />
					Back
				</Button>
			</div>
			<div className="grid gap-6 lg:grid-cols-4">
				<SettingsNav />
				<div className="grid gap-6 lg:col-span-3">
					<AccountCard user={user} />
					<AppearanceCard />
					<SessionsCard />
				</div>
			</div>
		</div>
	);
}

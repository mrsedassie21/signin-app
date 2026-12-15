import { createFileRoute } from "@tanstack/react-router";

import { formatDate } from "#/features/customers/lib/format";
import { PreferencesCard } from "#/features/settings/components/preferences-card";
import { SessionsCard } from "#/features/settings/components/sessions-card";

export const Route = createFileRoute("/_authed/settings/")({
	head: () => ({ meta: [{ title: "Settings" }] }),
	component: SettingsPage,
});

function SettingsPage() {
	const { user } = Route.useRouteContext();

	return (
		<div className="mx-auto grid max-w-3xl gap-6">
			<div>
				<h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
				<p className="text-sm text-muted-foreground">
					Signed in as {user.name} ({user.email}) since {formatDate(user.createdAt)}.
				</p>
			</div>
			<PreferencesCard />
			<SessionsCard />
		</div>
	);
}

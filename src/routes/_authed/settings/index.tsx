import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { settingsQueries } from "#/features/settings/api/queries";
import { PreferencesForm } from "#/features/settings/components/preferences-form";

export const Route = createFileRoute("/_authed/settings/")({
	loader: ({ context }) =>
		context.queryClient.ensureQueryData(settingsQueries.user(context.user.id)),
	head: () => ({ meta: [{ title: "Settings" }] }),
	component: SettingsPage,
});

function SettingsPage() {
	const { user } = Route.useRouteContext();
	const { data: settings } = useSuspenseQuery(settingsQueries.user(user.id));

	return (
		<div className="mx-auto grid max-w-3xl gap-6">
			<div>
				<h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
				<p className="text-sm text-muted-foreground">
					Signed in as {user.name} ({user.email}).
				</p>
			</div>
			{/* Remount when the settings change elsewhere, such as the theme button in the header. */}
			<PreferencesForm
				key={`${settings.theme}:${settings.menuLayout}`}
				userId={user.id}
				settings={settings}
			/>
		</div>
	);
}

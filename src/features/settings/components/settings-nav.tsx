const SECTIONS = [
	{ id: "account", label: "Account" },
	{ id: "appearance", label: "Appearance" },
	{ id: "sessions", label: "Sessions" },
];

export function SettingsNav() {
	return (
		<nav aria-label="Settings" className="hidden h-fit gap-1 lg:sticky lg:top-32 lg:grid">
			{SECTIONS.map((section) => (
				<a
					key={section.id}
					href={`#${section.id}`}
					className="rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground"
				>
					{section.label}
				</a>
			))}
		</nav>
	);
}

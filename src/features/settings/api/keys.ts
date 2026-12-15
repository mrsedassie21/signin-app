export const settingsKeys = {
	all: ["settings"] as const,
	sessions: () => [...settingsKeys.all, "sessions"] as const,
};

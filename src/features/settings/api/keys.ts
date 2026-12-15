export const settingsKeys = {
	all: ["settings"] as const,
	user: (userId: number) => [...settingsKeys.all, "user", userId] as const,
};

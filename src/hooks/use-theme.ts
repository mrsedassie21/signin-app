import { useSyncExternalStore } from "react";

import { type Theme, readTheme, setTheme, subscribeToTheme } from "#/lib/theme";

export function useTheme() {
	const theme = useSyncExternalStore<Theme>(subscribeToTheme, readTheme, () => "system");

	return { theme, setTheme };
}

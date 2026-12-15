import { useSyncExternalStore } from "react";

import { readAccent, readTheme, setAccent, setTheme, subscribeToTheme } from "#/lib/theme";
import type { Accent, Theme } from "#/lib/theme";

export function useTheme() {
	const theme = useSyncExternalStore<Theme>(subscribeToTheme, readTheme, () => "system");

	return { theme, setTheme };
}

export function useAccent() {
	const accent = useSyncExternalStore<Accent>(subscribeToTheme, readAccent, () => "default");

	return { accent, setAccent };
}

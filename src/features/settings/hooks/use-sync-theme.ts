import { useEffect, useEffectEvent } from "react";

import { readTheme, setTheme } from "#/lib/theme";
import type { Theme } from "#/lib/theme";

/**
 * The account's theme wins over the one stored in this browser. An account that
 * never picked one adopts this browser's theme, so nobody's choice is lost.
 */
export function useSyncTheme(theme: Theme | null, save: (theme: Theme) => void) {
	const adoptBrowserTheme = useEffectEvent(() => save(readTheme()));

	useEffect(() => {
		if (theme === null) {
			adoptBrowserTheme();
			return;
		}

		if (readTheme() !== theme) setTheme(theme);
	}, [theme]);
}
